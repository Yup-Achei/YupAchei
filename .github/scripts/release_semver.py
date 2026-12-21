#!/usr/bin/env python3
"""
Automacao de versionamento SemVer 2.0.0 e publicacao de tags/releases no GitHub.
Autocontida (apenas stdlib Python 3), fail-closed e idempotente.
Funciona para qualquer contribuidor usando exclusivamente secrets.GITHUB_TOKEN.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import List, Optional, Tuple

STABLE_TAG_RE = re.compile(r"^v(\d+)\.(\d+)\.(\d+)$")
PRE_TAG_RE = re.compile(r"^v(\d+)\.(\d+)\.(\d+)-(dev|rc)\.(\d+)$")
CONVENTIONAL_RE = re.compile(
    r"^(?P<type>[a-zA-Z]+)(?:\([^)]*\))?(?P<bang>!)?:\s*(?P<desc>.+)$"
)

CHANNEL_CONFIG = {
    "development": {"suffix": "dev", "prerelease": True, "make_latest": "false"},
    "staging": {"suffix": "rc", "prerelease": True, "make_latest": "false"},
    "production": {"suffix": None, "prerelease": False, "make_latest": "true"},
}


@dataclass
class CommitInfo:
    sha: str
    subject: str
    body: str


def run_git(*args: str) -> str:
    result = subprocess.run(
        ["git", *args],
        check=True,
        capture_output=True,
        text=True,
    )
    return result.stdout.strip()


def list_tags() -> List[str]:
    out = run_git("tag", "--list", "v*")
    return [line.strip() for line in out.splitlines() if line.strip()]


def parse_version(tag: str) -> Optional[Tuple[int, int, int]]:
    m = STABLE_TAG_RE.match(tag)
    if not m:
        return None
    return int(m.group(1)), int(m.group(2)), int(m.group(3))


def latest_stable_tag(tags: List[str]) -> Optional[Tuple[str, Tuple[int, int, int]]]:
    candidates = []
    for tag in tags:
        ver = parse_version(tag)
        if ver is not None:
            candidates.append((ver, tag))
    if not candidates:
        return None
    candidates.sort(reverse=True)
    ver, tag = candidates[0]
    return tag, ver


def latest_channel_tag(tags: List[str], suffix: Optional[str]) -> Optional[str]:
    if suffix is None:
        res = latest_stable_tag(tags)
        return res[0] if res else None
    matches = []
    for tag in tags:
        m = PRE_TAG_RE.match(tag)
        if m and m.group(4) == suffix:
            key = (int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(5)))
            matches.append((key, tag))
    if not matches:
        return None
    matches.sort(reverse=True)
    return matches[0][1]


def next_prerelease_number(tags: List[str], base: Tuple[int, int, int], suffix: str) -> int:
    max_num = 0
    for tag in tags:
        m = PRE_TAG_RE.match(tag)
        if not m:
            continue
        ver = (int(m.group(1)), int(m.group(2)), int(m.group(3)))
        if ver == base and m.group(4) == suffix:
            max_num = max(max_num, int(m.group(5)))
    return max_num + 1


def tag_points_to(tag: str, sha: str) -> bool:
    try:
        tag_sha = run_git("rev-list", "-n", "1", tag)
        return tag_sha.lower().startswith(sha.lower()) or sha.lower().startswith(tag_sha.lower())
    except subprocess.CalledProcessError:
        return False


def get_commits_since(since_tag: Optional[str], head_sha: str) -> List[CommitInfo]:
    rev_range = f"{since_tag}..{head_sha}" if since_tag else head_sha
    fmt = "%H%x1f%s%x1f%b%x1e"
    out = run_git("log", rev_range, f"--pretty=format:{fmt}")
    commits: List[CommitInfo] = []
    for record in out.split("\x1e"):
        record = record.strip()
        if not record:
            continue
        parts = record.split("\x1f", 2)
        if len(parts) < 2:
            continue
        sha = parts[0].strip()
        subject = parts[1].strip()
        body = parts[2].strip() if len(parts) > 2 else ""
        # Ignora commits internos de release para evitar loop
        if subject.lower().startswith("chore(release)"):
            continue
        commits.append(CommitInfo(sha=sha, subject=subject, body=body))
    return commits


def classify_bump(commits: List[CommitInfo]) -> str:
    bump = "patch"
    for c in commits:
        if "BREAKING CHANGE:" in c.body or "BREAKING-CHANGE:" in c.body:
            return "major"
        m = CONVENTIONAL_RE.match(c.subject)
        if not m:
            continue
        if m.group("bang"):
            return "major"
        if m.group("type").lower() == "feat":
            bump = "minor"
    return bump


def apply_bump(ver: Tuple[int, int, int], bump: str) -> Tuple[int, int, int]:
    major, minor, patch = ver
    if bump == "major":
        return major + 1, 0, 0
    if bump == "minor":
        return major, minor + 1, 0
    return major, minor, patch + 1


def build_changelog(tag: str, branch: str, commits: List[CommitInfo], base_ref: Optional[str]) -> str:
    breaking, features, fixes, others = [], [], [], []
    for c in commits:
        short = c.sha[:7]
        line = f"- {c.subject} (`{short}`)"
        m = CONVENTIONAL_RE.match(c.subject)
        is_breaking = (
            "BREAKING CHANGE:" in c.body
            or "BREAKING-CHANGE:" in c.body
            or (m and bool(m.group("bang")))
        )
        if is_breaking:
            breaking.append(line)
        elif m and m.group("type").lower() == "feat":
            features.append(line)
        elif m and m.group("type").lower() == "fix":
            fixes.append(line)
        else:
            others.append(line)

    sections = [f"## Release `{tag}` ({branch})"]
    if base_ref:
        sections.append(f"Comparado desde `{base_ref}` ({len(commits)} commits).")
    else:
        sections.append(f"Release inicial do canal ({len(commits)} commits).")

    if breaking:
        sections.append("### Breaking Changes\n" + "\n".join(breaking))
    if features:
        sections.append("### Novidades\n" + "\n".join(features))
    if fixes:
        sections.append("### Correcoes\n" + "\n".join(fixes))
    if others:
        sections.append("### Outras alteracoes\n" + "\n".join(others[:40]))
        if len(others) > 40:
            sections.append(f"_...e mais {len(others) - 40} alteracoes._")

    return "\n\n".join(sections)


def write_summary(text: str) -> None:
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as fh:
            fh.write(text.rstrip() + "\n")


def publish_github_release(
    repo: str,
    token: str,
    tag: str,
    target_sha: str,
    body: str,
    prerelease: bool,
    make_latest: str,
) -> dict:
    url = f"https://api.github.com/repos/{repo}/releases"
    payload = {
        "tag_name": tag,
        "target_commitish": target_sha,
        "name": tag,
        "body": body,
        "draft": False,
        "prerelease": prerelease,
        "make_latest": make_latest,
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "yupachei-release-semver",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.load(resp)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"GitHub API erro HTTP {exc.code}: {detail}") from exc


def main() -> int:
    parser = argparse.ArgumentParser(description="Release SemVer automatico para YupAchei")
    parser.add_argument("--branch", required=True, help="Branch alvo (development, staging, production)")
    parser.add_argument("--sha", required=True, help="Commit SHA completo verificado pelo CI")
    parser.add_argument("--initial-version", default="0.1.0", help="Versao base inicial (sem 'v')")
    parser.add_argument("--dry-run", action="store_true", help="Apenas simula sem criar tag/release")
    args = parser.parse_args()

    branch = args.branch.strip()
    if branch not in CHANNEL_CONFIG:
        print(f"Branch '{branch}' nao gera release automatica. Ignorando.")
        return 0

    init_match = re.match(r"^(\d+)\.(\d+)\.(\d+)$", args.initial_version.strip())
    if not init_match:
        print(f"::error::INITIAL_VERSION invalida: '{args.initial_version}'. Use X.Y.Z.", file=sys.stderr)
        return 1
    initial_ver = (int(init_match.group(1)), int(init_match.group(2)), int(init_match.group(3)))

    cfg = CHANNEL_CONFIG[branch]
    suffix: Optional[str] = cfg["suffix"]
    tags = list_tags()

    # Idempotencia: se a ultima tag do mesmo canal ja aponta para este commit, nao duplica
    prev_channel = latest_channel_tag(tags, suffix)
    if prev_channel and tag_points_to(prev_channel, args.sha):
        msg = f"Release ja existente para `{args.sha[:7]}` no canal `{branch}`: `{prev_channel}`."
        print(msg)
        write_summary(f"### Release SemVer\n- {msg}\n")
        return 0

    # Commits para changelog (desde a ultima tag do canal) e para bump (desde a ultima estavel)
    stable = latest_stable_tag(tags)
    commits_for_notes = get_commits_since(prev_channel, args.sha)
    if not commits_for_notes:
        msg = f"Nenhum commit elegivel desde `{prev_channel or 'inicio'}`. Release ignorada."
        print(msg)
        write_summary(f"### Release SemVer\n- {msg}\n")
        return 0

    if stable is None:
        next_base = initial_ver
        bump = "initial"
    else:
        stable_tag, stable_ver = stable
        commits_for_bump = get_commits_since(stable_tag, args.sha)
        bump = classify_bump(commits_for_bump)
        next_base = apply_bump(stable_ver, bump)

    if suffix is None:
        next_tag = f"v{next_base[0]}.{next_base[1]}.{next_base[2]}"
    else:
        pre_num = next_prerelease_number(tags, next_base, suffix)
        next_tag = f"v{next_base[0]}.{next_base[1]}.{next_base[2]}-{suffix}.{pre_num}"

    if next_tag in tags:
        print(f"::error::Tag '{next_tag}' ja existe (abortando em modo fail-closed).", file=sys.stderr)
        return 1

    notes = build_changelog(next_tag, branch, commits_for_notes, prev_channel)
    print(f"Branch: {branch} | SHA: {args.sha[:7]} | Bump: {bump} | Tag: {next_tag} | Prerelease: {cfg['prerelease']}")

    if args.dry_run:
        print("\n--- DRY RUN CHANGELOG ---\n")
        print(notes)
        write_summary(
            f"### Release SemVer (Dry-Run)\n"
            f"- **Branch:** `{branch}`\n"
            f"- **Tag prevista:** `{next_tag}` (`bump: {bump}`)\n"
            f"- **Commits:** `{len(commits_for_notes)}`\n"
        )
        return 0

    repo = os.environ.get("GITHUB_REPOSITORY", "")
    token = os.environ.get("GITHUB_TOKEN", "")
    if not repo or not token:
        print("::error::GITHUB_REPOSITORY ou GITHUB_TOKEN ausentes.", file=sys.stderr)
        return 1

    release = publish_github_release(
        repo=repo,
        token=token,
        tag=next_tag,
        target_sha=args.sha,
        body=notes,
        prerelease=bool(cfg["prerelease"]),
        make_latest=str(cfg["make_latest"]),
    )
    html_url = release.get("html_url", "")
    print(f"Release publicada: {next_tag} -> {html_url}")
    write_summary(
        f"### Release Publicada\n"
        f"- **Branch:** `{branch}`\n"
        f"- **Tag:** `{next_tag}` (`bump: {bump}`)\n"
        f"- **Tipo:** `{'pre-release' if cfg['prerelease'] else 'official'}`\n"
        f"- **Link:** {html_url}\n"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
