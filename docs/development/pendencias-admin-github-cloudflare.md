# Checklist de Configurações Pendentes (Admin / Dona do Repositório)

Este guia reúne, passo a passo, **apenas** as configurações que exigem permissão de **administrador** na organização/repositório GitHub (`Yup-Achei/YupAchei`) ou acesso ao painel de **DNS / Cloudflare** do domínio oficial.

Toda a infraestrutura da VPS Hostinger, o túnel `cloudflared`, o hardening de segurança (SSH *forced-command*, `ufw`, `fail2ban`, rotação de logs, containers não-root/`read_only`/`cap_drop: [ALL]`), o Dependabot e a automação de releases SemVer **já estão concluídos e funcionando**.

> **Segurança:** este documento não contém senhas, tokens nem chaves privadas. Nunca envie segredos em PRs, issues ou chats abertos.

---

## Resumo Rápido das Pendências

| # | Área | Objetivo | Impacto |
| :-: | :--- | :--- | :--- |
| 1 | GitHub Actions | Permitir que o `GITHUB_TOKEN` crie tags e Releases automáticas | Necessário para o `Automated Release (SemVer)` publicar `v0.1.0-dev.1`, `-rc.N` e `vX.Y.Z` |
| 2 | GitHub Branches | Ativar **Branch Protection / Rulesets** em `development`, `staging` e `production` | **Único item crítico pendente** — impede push direto e burla do fluxo de promoção |
| 3 | GitHub Environments | Criar Environments `development`, `staging` e `production` (com aprovação manual em `production`) | Isola os segredos de deploy por ambiente |
| 4 | GitHub Code Security | Ativar Secret Scanning, Push Protection e alertas do Dependabot | Previne vazamento acidental de credenciais e dependências vulneráveis |
| 5 | Cloudflare / Domínio | Apontar o subdomínio de `dev` no **Cloudflare Tunnel** (`127.0.0.1:8089`) e ativar **Cloudflare Access** | Substitui o link temporário por endereço oficial HTTPS protegido |
| 6 | Supabase *(quando pronto)* | Criar projetos separados por ambiente (`dev`, `staging`, `prod`) | Sai dos dados simulados em memória |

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

Sem essa regra, qualquer pessoa com permissão de escrita pode fazer push direto em `staging` ou `production`, contornando o gate `enforce-promotion-order.yml`.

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

## Passo 5 — Cloudflare Tunnel: Endereço Oficial de `dev` + Proteção de Acesso

O conector `cloudflared` já está instalado, saudável e rodando como serviço permanente (`systemd`) na VPS Hostinger. Nenhuma porta HTTP/HTTPS (`80`/`443`) foi aberta no firewall da VPS — todo o tráfego entra exclusivamente pelo túnel da Cloudflare.

### 5.1. Criar o Public Hostname para `development`
1. Acesse o painel **Cloudflare Zero Trust → Networks → Tunnels**.
2. Selecione o túnel da VPS Hostinger e clique em **Edit / Configure**.
3. Abra a aba **Public Hostname** → **Add a public hostname**.
4. Preencha:
   - **Subdomain:** `dev` *(ou o nome escolhido, ex.: `dev.yupachei.com.br`)*
   - **Domain:** selecione o domínio oficial do YupAchei
   - **Type:** `HTTP`
   - **URL:** `127.0.0.1:8089`
   > **Atenção:** use **`127.0.0.1:8089`** (não `8080`). O container do frontend escuta em `8089` no host e já faz proxy interno de `/api/` e `/uploads/` para o backend (`8080` na rede interna Docker).
5. Clique em **Save hostname**.

### 5.2. *(Recomendado)* Proteger `dev` com Cloudflare Access (Login por E-mail / OTP)
Como `dev` roda com `ASPNETCORE_ENVIRONMENT=Development`, é altamente recomendado deixá-lo restrito à equipe:

1. No **Cloudflare Zero Trust**, vá em **Access → Applications → Add an application**.
2. Escolha **Self-hosted**.
3. Defina o domínio exatamente igual ao hostname criado (ex.: `dev.yupachei.com.br`).
4. Crie uma política **Allow** incluindo apenas os e-mails (ou domínio de e-mail) dos integrantes da equipe.
5. Em **Authentication**, mantenha **One-time PIN** (envia código de 6 dígitos por e-mail — zero custo, sem senha extra).
6. Salve.

### 5.3. Avisar o responsável pela VPS após criar o hostname
Assim que o subdomínio estiver salvo, informe a URL HTTPS oficial (ex.: `https://dev.yupachei.com.br`) para que seja atualizada a variável `CORS_ALLOWED_ORIGIN` em `/opt/stacks/dev/.env` e recriada a stack:

```bash
cd /opt/stacks/dev && docker compose -f docker-compose.dev.yml up -d
```

---

## Passo 6 — Banco de Dados Supabase *(quando for sair dos dados fakes)*

Atualmente o backend opera automaticamente com repositórios em memória quando `ConnectionStrings:DefaultConnection` está vazio. Quando o Supabase for provisionado:

1. Crie **um projeto Supabase separado por ambiente** (nunca compartilhe o mesmo banco entre `dev`, `staging` e `production`):
   - `yupachei-dev`
   - `yupachei-staging`
   - `yupachei-prod`
2. Forneça por **canal seguro** (nunca em issue/PR/chat público) a string de conexão PostgreSQL (formato Npgsql, com `SSL Mode=Require`) do ambiente `development` para ser preenchida em `/opt/stacks/dev/.env` (`SUPABASE_DB_CONNECTION`).

---

## Checklist Final para Marcar

- [ ] Passo 1 — `Workflow permissions` em **Read and write permissions**
- [ ] Passo 2.1 — Branch protection ativa em `development`
- [ ] Passo 2.2 — Branch protection ativa em `staging`
- [ ] Passo 2.3 — Branch protection ativa em `production`
- [ ] Passo 3 — Environments `development`, `staging` e `production` criados (com revisão obrigatória em `production`)
- [ ] Passo 4 — Secret Scanning, Push Protection e Dependabot alerts ativados
- [ ] Passo 5.1 — Public Hostname `dev` → `HTTP 127.0.0.1:8089` criado no Cloudflare Tunnel
- [ ] Passo 5.2 — Cloudflare Access (OTP por e-mail) ativado para o ambiente `dev`
- [ ] Passo 5.3 — URL oficial de `dev` informada para atualizar `CORS_ALLOWED_ORIGIN` na VPS
- [ ] Passo 6 — Projetos Supabase criados (quando aplicável)

---

## Referências
- Documentação completa (executiva e técnica) no Confluence: [Infraestrutura VPS Hostinger, Cloudflare Tunnel e CI/CD (Development)](https://yupachei.atlassian.net/wiki/spaces/YupAchei/pages/29720578/Infraestrutura+VPS+Hostinger+Cloudflare+Tunnel+e+CI+CD+Development)
- Épico no Jira: **KAN-80** (pendências de governança em **KAN-90**, Cloudflare em **KAN-87**, Supabase em **KAN-88**, `staging`/`production` em **KAN-89**)
- Documentação do pipeline no repositório: `docs/development/ci-cd.md`
