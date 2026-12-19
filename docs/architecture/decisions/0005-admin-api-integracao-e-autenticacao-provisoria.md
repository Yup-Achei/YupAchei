# 0005. Integração do Painel Admin com a API .NET 10, Invalidação de Cache e Proteção Provisória

Date: 2026-12-19
Status: Aprovado

## Context

O painel administrativo (`/admin`, `frontend/src/features/admin`) foi inicialmente implementado em modo *frontend-first*, persistindo edições em `localStorage` e validando a chave de acesso apenas no cliente (`VITE_ADMIN_KEY`). Enquanto isso, as páginas públicas do frontend ainda liam mocks estáticos em JSON, fazendo com que edições no `/admin` não refletissem nas telas públicas (`/`, `/local/:id`, `/eventos`).

Além disso, o mecanismo definitivo de autenticação com JWT e papéis (`KAN-39` / `KAN-40`, conforme ADR 0003) ainda não foi implementado no backend, e o storage definitivo de mídia em nuvem (Supabase Storage / S3) ainda será conectado em etapa posterior.

## Decision

1. **Endpoints administrativos na `YupAchei.API` (`/api/admin/*`):**
   - Expor CRUD e moderação de locais (`/api/admin/places`) e eventos (`/api/admin/events`), separados do catálogo público (`ICatalogService`) por meio de `IAdminCatalogService` na camada `Application`.
   - Mutação de entidades via métodos explícitos de domínio (`Place.Update`, `Event.Update`), preservando invariantes e compatibilidade com `InMemory*Repository` e `Ef*Repository` (PostgreSQL/Supabase).
2. **Invalidação imediata do `OutputCache`:**
   - A política `"PublicCatalog"` recebe a tag `"public-catalog"`.
   - Toda operação de escrita administrativa (`POST`/`PUT`/`PATCH`) chama `IOutputCacheStore.EvictByTagAsync("public-catalog", ct)`, garantindo que edições e mudanças de status reflitam imediatamente nos endpoints públicos.
3. **Proteção provisória no servidor (`AdminApiKeyAttribute`):**
   - Remover qualquer chave secreta do bundle JS do frontend (`VITE_ADMIN_KEY`).
   - Validar o header `X-Admin-Key` no servidor contra `Admin:ApiKey` (comparação em tempo constante). Em `Development`, existe fallback local explícito (`yup-admin-dev`) quando `Admin:ApiKey` não está definida; fora de `Development`, a API falha fechada (`503`) sem chave configurada.
   - Esta camada será substituída por `[Authorize(Roles = "Admin")]` quando entrar a autenticação oficial (`KAN-39`/`KAN-40`).
4. **Upload de mídia via `IMediaStorageService`:**
   - Rejeitar Data URLs base64 no backend para evitar payloads gigantes no banco (`jsonb`).
   - Disponibilizar `POST /api/admin/media` respaldado por `IMediaStorageService`, iniciado com `LocalMediaStorageService` (`wwwroot/uploads`, servido em `/uploads`) e pronto para troca por Supabase Storage/S3 sem impacto nos controllers ou no frontend.
5. **Catálogo público conectado à API:**
   - As páginas públicas do frontend consomem `placesService`, `eventsService` e `categoriesService` via `src/hooks/useCatalog.ts`, mantendo fallback resiliente para mocks quando a API estiver indisponível (offline/testes unitários).

## Consequences

- **Benefícios:** Edições, criações e moderações (`aprovado` / `em_revisao`) feitas no `/admin` persistem no backend (PostgreSQL/Supabase ou InMemory) e aparecem imediatamente em `/`, `/local/:id`, `/eventos`, `/busca` e `/categoria/:slug`.
- **Segurança:** Nenhuma chave administrativa fica embutida no bundle do cliente; todas as escritas exigem validação no servidor.
- **Limitações assumidas:** A autenticação por chave única (`X-Admin-Key`) não identifica operadores individuais nem substitui RBAC/auditoria; o armazenamento local em disco (`wwwroot/uploads`) destina-se apenas ao desenvolvimento até a integração com Storage em nuvem.
