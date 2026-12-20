# CI/CD — YupAchei (`development` → `staging` → `production`)

O repositório oficial do projeto opera no **GitHub** (`Yup-Achei/YupAchei`). A esteira do Bitbucket (`bitbucket-pipelines.yml`) está em desligamento gradual e não executa mais gatilhos automáticos.

## 1. Fluxo Obrigatório de Promoção

```text
feature/* ─► PR ─► development ─► PR ─► staging ─► PR ─► production
                   (CI Dev)             (Gate + CI)      (Gate + CI)
```

- **`staging`** só aceita PR vindo de **`development`** (com o último run de `CI Development` concluído com `success`).
- **`production`** só aceita PR vindo de **`staging`** (com o último run de `CI Promotion` concluído com `success`).
- O workflow `.github/workflows/enforce-promotion-order.yml` bloqueia automaticamente qualquer PR fora dessa ordem ou com CI de origem vermelho/ausente.

## 2. Workflows Ativos (`.github/workflows/`)

| Workflow | Gatilho | O que valida / entrega |
| :--- | :--- | :--- |
| `ci-development.yml` | Push e PR para `development` | Gitleaks (segredos), Backend (.NET 10 + NuGet audit + Cobertura Cobertura no summary/artifact), Frontend (Node 22 + npm audit + Oxlint + Vitest LCOV no summary/artifact + Build com `VITE_API_URL=/api`), build Docker + scan **Trivy** (`CRITICAL`/`HIGH`), push no **GHCR** (`sha-<curto>` e `dev`) apenas em `push` para `development`. |
| `enforce-promotion-order.yml` | PR para `staging` ou `production` | Bloqueia qualquer origem fora de `development → staging → production` e valida via API do GitHub que o CI da branch de origem passou com `success` para aquele commit. |
| `ci-promote.yml` | Push e PR para `staging` e `production` | Revalida Gitleaks, Backend, Frontend, cobertura, Docker e Trivy. Em `push`, publica no GHCR `:staging`/`:production` (e `:latest` em `production`) + `:sha-<curto>`. |
| `codeql.yml` | Push/PR em `development`, `staging`, `production`, `main` + semanal | Análise estática de segurança (**CodeQL**) com `security-extended` para `csharp` e `javascript-typescript`. |
| `deploy-development.yml` | Após sucesso de `CI Development` em `development` ou manual (`workflow_dispatch`) | Deploy via SSH na VPS Hostinger com `docker compose -f docker-compose.dev.yml`, smoke test em `/health` e `/` e **rollback automático** para a tag `sha` anterior se falhar. Enquanto os secrets da VPS não existirem, o job é adiado com aviso (sem deixar a esteira vermelha). |

## 3. Branch Protection & Segurança no GitHub

Configure em **Settings → Branches → Add branch protection rule** (ou **Rulesets**):

| Branch | Exigir PR | Bloquear force-push | Status checks obrigatórios |
| :--- | :---: | :---: | :--- |
| `development` | Sim | Sim | `CI Development`, `Analyze (csharp)`, `Analyze (javascript-typescript)` |
| `staging` | Sim | Sim | `Enforce Promotion Order`, `CI Promotion`, `Analyze (csharp)`, `Analyze (javascript-typescript)` |
| `production` | Sim | Sim | `Enforce Promotion Order`, `CI Promotion`, `Analyze (csharp)`, `Analyze (javascript-typescript)` |

Em **Settings → Code security** (gratuito para repositórios públicos):
- Ative **Secret scanning** e **Push protection**.
- Ative **Dependabot alerts**.

Em **Settings → Environments → `development`:**
- Quando as credenciais da VPS Hostinger estiverem disponíveis, cadastre os secrets:
  - `HOSTINGER_HOST` — IP ou hostname da VPS.
  - `HOSTINGER_USER` — usuário dedicado `deploy` (nunca `root`).
  - `HOSTINGER_SSH_KEY` — chave privada `ed25519` exclusiva do GitHub Actions.
  - `HOSTINGER_PORT` — opcional (padrão `22`).
  - `VPS_APP_DIR` — opcional (padrão `/opt/yupachei-dev`).

## 4. Banco de Dados (Supabase) & Segredos

- Utilize um **projeto Supabase exclusivo para cada ambiente** (`development`, `staging` e `production`).
- Nunca commite `.env` reais — apenas templates `.env.example` / `.env.dev.example`.
- Na VPS, copie `.env.dev.example` para `/opt/yupachei-dev/.env` (`chmod 600 .env`) e preencha:
  - `SUPABASE_DB_CONNECTION` (formato Npgsql com `SSL Mode=Require`).
  - `ADMIN_API_KEY` (gerada com `openssl rand -hex 32` — obrigatória no Compose, **nunca** use o fallback local `yup-admin-dev` em servidor).
  - `CORS_ALLOWED_ORIGIN` (origem HTTPS do ambiente restrito de desenvolvimento).
  - `DATABASE_SEED_ON_STARTUP=false` (ative manualmente só no primeiro bootstrap, se desejar popular dados de exemplo).

## 5. Bootstrap da VPS Hostinger (quando o acesso estiver liberado)

1. Criar usuário `deploy` com permissão apenas no grupo `docker` e diretório `/opt/yupachei-dev`.
2. Configurar firewall (`ufw`): liberar apenas `80/443` (e restringir `22` por IP ou Tailscale/VPN). Ativar `fail2ban`.
3. Copiar `docker-compose.dev.yml` e criar `.env` (baseado em `.env.dev.example`) em `/opt/yupachei-dev`.
4. Publicar o acesso restrito na frente de `127.0.0.1:8089` (frontend já faz proxy interno de `/api/` e `/uploads/` para `backend:8080`):
   - **Recomendado:** Cloudflare Access (Zero Trust) ou Tailscale.
   - **Alternativa:** Caddy/Nginx com HTTPS automático + HTTP Basic Auth.
5. Valide a visibilidade dos pacotes GHCR da organização `Yup-Achei` e as permissões do `GITHUB_TOKEN` em `Settings → Actions → General → Workflow permissions`.
