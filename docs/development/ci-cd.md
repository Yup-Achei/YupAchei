# CI/CD — YupAchei (`development` → Hostinger VPS)

O repositório oficial do projeto agora opera no **GitHub** (`Yup-Achei/YupAchei`). A esteira do Bitbucket (`bitbucket-pipelines.yml`) está em desligamento gradual e não executa mais gatilhos automáticos.

## 1. Workflows Ativos (`.github/workflows/`)

| Workflow | Gatilho | O que valida / entrega |
| :--- | :--- | :--- |
| `ci-development.yml` | Push e PR para `development` | Gitleaks (segredos), Backend (.NET 10 + NuGet audit + Cobertura Cobertura no summary/artifact), Frontend (Node 22 + npm audit + Oxlint + Vitest LCOV no summary/artifact + Build com `VITE_API_URL=/api`), build Docker + scan **Trivy** (`CRITICAL`/`HIGH`), push no **GHCR** (`sha-<curto>` e `dev`) apenas em `push` para `development`. |
| `codeql.yml` | Push/PR em `development` e `main` + semanal | Análise estática de segurança (**CodeQL**) com `security-extended` para `csharp` e `javascript-typescript`. |
| `deploy-development.yml` | Após sucesso de `CI Development` em `development` ou manual (`workflow_dispatch`) | Deploy via SSH na VPS Hostinger com `docker compose -f docker-compose.dev.yml`, smoke test em `/health` e `/` e **rollback automático** para a tag `sha` anterior se falhar. Enquanto os secrets da VPS não existirem, o job é adiado com aviso (sem deixar a esteira vermelha). |

## 2. Configuração no GitHub (Branch Protection & Environment)

1. **Settings → Branches → Branch protection rule (`development`):**
   - Require a pull request before merging.
   - Require status checks to pass before merging: marque `CI Development` (e os checks do `CodeQL` quando disponíveis).
   - Block force pushes.
2. **Settings → Environments → `development`:**
   - Quando as credenciais da VPS Hostinger estiverem disponíveis, cadastre os secrets:
     - `HOSTINGER_HOST` — IP ou hostname da VPS.
     - `HOSTINGER_USER` — usuário dedicado `deploy` (nunca `root`).
     - `HOSTINGER_SSH_KEY` — chave privada `ed25519` exclusiva do GitHub Actions.
     - `HOSTINGER_PORT` — opcional (padrão `22`).
     - `VPS_APP_DIR` — opcional (padrão `/opt/yupachei-dev`).

## 3. Banco de Dados (Supabase)

- Utilize um **projeto Supabase exclusivo para `development`** (nunca compartilhe credenciais de produção).
- Copie `.env.dev.example` para `/opt/yupachei-dev/.env` na VPS e preencha:
  - `SUPABASE_DB_CONNECTION` (formato Npgsql com `SSL Mode=Require`).
  - `ADMIN_API_KEY` (gerada com `openssl rand -hex 32` — obrigatória no Compose, sem fallback `yup-admin-dev`).
  - `CORS_ALLOWED_ORIGIN` (origem HTTPS do ambiente restrito de desenvolvimento).
  - `DATABASE_SEED_ON_STARTUP=false` (ative manualmente só no primeiro bootstrap, se desejar popular dados de exemplo).

## 4. Bootstrap da VPS Hostinger (quando o acesso estiver liberado)

1. Criar usuário `deploy` com permissão apenas no grupo `docker` e diretório `/opt/yupachei-dev`.
2. Configurar firewall (`ufw`): liberar apenas `80/443` (e restringir `22` por IP ou Tailscale/VPN). Ativar `fail2ban`.
3. Copiar `docker-compose.dev.yml` e criar `.env` (baseado em `.env.dev.example`, permissão `chmod 600 .env`) em `/opt/yupachei-dev`.
4. Publicar o acesso restrito na frente de `127.0.0.1:8089` (frontend já faz proxy interno de `/api/` e `/uploads/` para `backend:8080`):
   - **Recomendado:** Cloudflare Access (Zero Trust) ou Tailscale.
   - **Alternativa:** Caddy/Nginx com HTTPS automático + HTTP Basic Auth.
5. Como as imagens do GHCR são publicadas pela organização `Yup-Achei`, valide a visibilidade do pacote (`private` ou `public`) e as permissões do `GITHUB_TOKEN` em `Settings → Actions → General → Workflow permissions`.
