# Checklist de Configurações Pendentes (Admin / Dona do Repositório)

Este guia reúne, passo a passo, **apenas** as configurações que exigem permissão de **administrador** na organização/repositório GitHub (`Yup-Achei/YupAchei`) ou acesso ao painel do **Registro.br** do domínio oficial.

Toda a infraestrutura da VPS Hostinger, o túnel `cloudflared`, o hardening de segurança (SSH *forced-command*, `ufw`, `fail2ban`, rotação de logs, containers não-root/`read_only`/`cap_drop: [ALL]`), o Dependabot e a automação de releases SemVer **já estão concluídos e funcionando**. O acesso ao **Cloudflare** e ao **Supabase** já está sob responsabilidade do time técnico (Michel).

> **Segurança:** este documento não contém senhas, tokens nem chaves privadas. Nunca envie segredos em PRs, issues ou chats abertos.

---

## Resumo Rápido das Pendências

| # | Área | Objetivo | Impacto |
| :-: | :--- | :--- | :--- |
| 1 | GitHub Actions | Permitir que o `GITHUB_TOKEN` crie tags e Releases automáticas | Necessário para o `Automated Release (SemVer)` publicar `v0.1.0-dev.1`, `-rc.N` e `vX.Y.Z` |
| 2 | GitHub Branches | Ativar **Branch Protection / Rulesets** em `development`, `staging` e `production` | **Único item crítico pendente** — trava o botão de **Merge** até o pipeline passar e impede push direto |
| 3 | GitHub Environments | Criar Environments `development`, `staging` e `production` (com aprovação manual em `production`) | Isola os segredos de deploy por ambiente |
| 4 | GitHub Code Security | Ativar Secret Scanning, Push Protection e alertas do Dependabot | Previne vazamento acidental de credenciais e dependências vulneráveis |
| 5 | Registro.br | Alterar os **nameservers (DNS)** do domínio oficial para os nameservers da Cloudflare | Libera o túnel e o endereço HTTPS definitivo (`dev.*`, `staging.*`, produção) |

---

## Passo 1 — Permissões do `GITHUB_TOKEN` (Releases e GHCR)

1. No GitHub, abra o repositório **`Yup-Achei/YupAchei`**.
2. Vá em **Settings → Actions → General**.
3. Role até **Workflow permissions**.
4. Selecione **Read and write permissions**.
5. *(Opcional)* Deixe desmarcado *"Allow GitHub Actions to create and approve pull requests"* (não é necessário).
6. Clique em **Save**.

> **Por quê:** garante que o workflow `Automated Release (SemVer)` consiga criar tags (`v0.1.0-dev.1`, `v0.1.0-rc.1`, `v0.1.0`) e publicar na aba **Releases** para qualquer contribuidor, sem precisar de token pessoal.

---

## Passo 2 — Branch Protection / Rulesets (Crítico #2)

Esta regra faz duas coisas essenciais:
1. **Bloqueia o botão de Merge** enquanto os testes/análises de segurança do pipeline não estiverem verdes.
2. **Impede push direto** em `staging` e `production`, evitando que alguém contorne o gate `enforce-promotion-order.yml`.

1. Vá em **Settings → Branches** (ou **Settings → Rules → Rulesets**).
2. Crie uma regra para **cada uma** das três branches abaixo:

### 2.1. Branch `development`
- [x] **Require a pull request before merging** *(exigir pelo menos 1 aprovação, se desejado)*
- [x] **Require status checks to pass before merging**
  - [x] Marque **Require branches to be up to date before merging** *(recomendado)*
  - Adicione os checks:
    - `CI Development`
    - `Analyze (csharp)`
    - `Analyze (javascript-typescript)`
- [x] **Block force pushes**
- [x] **Do not allow bypassing the above settings** *(ou restrito apenas a admins para emergências)*

### 2.2. Branch `staging`
- [x] **Require a pull request before merging**
- [x] **Require status checks to pass before merging**
  - Adicione os checks:
    - `Enforce Promotion Order`
    - `CI Promotion`
    - `Analyze (csharp)`
    - `Analyze (javascript-typescript)`
- [x] **Block force pushes**

### 2.3. Branch `production`
- [x] **Require a pull request before merging** *(recomendado: exigir aprovação de code owner / liderança)*
- [x] **Require status checks to pass before merging**
  - Adicione os checks:
    - `Enforce Promotion Order`
    - `CI Promotion`
    - `Analyze (csharp)`
    - `Analyze (javascript-typescript)`
- [x] **Block force pushes**

> **Dica:** se algum nome de check não aparecer na busca, basta rodar um PR nessa branch uma vez — o GitHub lista automaticamente os checks recentes.

---

## Passo 3 — GitHub Environments (Isolamento de Deploy)

Atualmente os secrets `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` e `VPS_HOST_FINGERPRINT` estão cadastrados no nível geral do repositório para que o deploy de `development` já funcione.

1. Vá em **Settings → Environments**.
2. Clique em **New environment** e crie os três nomes exatamente assim:
   - `development`
   - `staging`
   - `production`
3. Em **`production`**, ative:
   - [x] **Required reviewers** — adicione a liderança responsável por aprovar publicações em produção.
   - [x] **Deployment branches and tags** → **Selected branches and tags** → adicione somente `production`.
4. Em **`staging`**, restrinja **Deployment branches** para somente `staging`.
5. Em **`development`**, restrinja **Deployment branches** para somente `development`.
6. *(Quando replicarmos `staging` e `production` — tarefa `KAN-89`)*: mover os secrets de VPS para dentro de cada Environment correspondente, com chaves SSH distintas por ambiente.

---

## Passo 4 — Code Security do Repositório

Em repositório público, estes recursos do GitHub são gratuitos:

1. Vá em **Settings → Code security** (ou **Code security and analysis**).
2. Ative:
   - [x] **Dependabot alerts**
   - [x] **Dependabot security updates** *(complementa o `.github/dependabot.yml` já configurado)*
   - [x] **Secret scanning**
   - [x] **Push protection** *(bloqueia acidentalmente dar `git push` contendo tokens ou senhas)*

---

## Passo 5 — Registro.br (Delegação de DNS para a Cloudflare)

O **Cloudflare** (túnel `cloudflared`, *Public Hostnames* e *Cloudflare Access*) já está sob controle técnico do Michel. A única ação necessária no **Registro.br** é delegar os nameservers do domínio oficial para a conta da Cloudflare:

1. Acesse [registro.br](https://registro.br) e entre com a conta proprietária do domínio.
2. Clique no domínio oficial do **YupAchei**.
3. Role até a seção **DNS** e clique em **Alterar Servidores DNS**.
4. Substitua os nameservers atuais pelos **2 nameservers da Cloudflare** que o Michel informar *(ex.: `nome1.ns.cloudflare.com` e `nome2.ns.cloudflare.com`)*.
5. Clique em **Salvar dados**.

> **Prazo:** a propagação no Registro.br costuma levar de alguns minutos até algumas horas. Assim que propagar, o Michel assume no painel da Cloudflare (Public Hostname `dev` → `HTTP 127.0.0.1:8089`, Cloudflare Access com OTP por e-mail e atualização de `CORS_ALLOWED_ORIGIN` na VPS).

> **Supabase:** já sob acesso do time técnico; será configurado por ambiente (`dev`, `staging`, `prod`) quando o projeto sair dos dados em memória (`KAN-88`).

---

## Checklist Final para Marcar

- [ ] Passo 1 — `Workflow permissions` em **Read and write permissions**
- [ ] Passo 2.1 — Branch protection ativa em `development` (botão de Merge travado até CI/CodeQL passar)
- [ ] Passo 2.2 — Branch protection ativa em `staging`
- [ ] Passo 2.3 — Branch protection ativa em `production`
- [ ] Passo 3 — Environments `development`, `staging` e `production` criados (com revisão obrigatória em `production`)
- [ ] Passo 4 — Secret Scanning, Push Protection e Dependabot alerts ativados
- [ ] Passo 5 — Nameservers do domínio no **Registro.br** apontados para a Cloudflare

---

## Referências
- Documentação completa (executiva e técnica) no Confluence: [Infraestrutura VPS Hostinger, Cloudflare Tunnel e CI/CD (Development)](https://yupachei.atlassian.net/wiki/spaces/YupAchei/pages/29720578/Infraestrutura+VPS+Hostinger+Cloudflare+Tunnel+e+CI+CD+Development)
- Épico no Jira: **KAN-80** (pendências de governança em **KAN-90**, Cloudflare em **KAN-87**, Supabase em **KAN-88**, `staging`/`production` em **KAN-89**)
- Documentação do pipeline no repositório: `docs/development/ci-cd.md`
