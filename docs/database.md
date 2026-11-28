# Banco de dados — PostgreSQL (Supabase) + EF Core

O catálogo público (lugares, parceiros, depoimentos e eventos) é persistido em **PostgreSQL**
(hospedado no **Supabase**) via **EF Core 10 + Npgsql** na camada `YupAchei.Infrastructure`.

> Domain e Application não conhecem o banco: tudo fica em `Infrastructure/Persistence`
> (DbContext, configurations Fluent API, conversores, seeder) e `Infrastructure/Repositories`
> (`EfPlaceRepository`, `EfEventRepository`).

## Visão geral

| Item | Onde |
|---|---|
| DbContext | `backend/src/YupAchei.Infrastructure/Persistence/YupAcheiDbContext.cs` |
| Mapeamentos Fluent API | `Persistence/Configurations/*Configuration.cs` |
| Conversores jsonb / text[] / timestamptz | `Persistence/Conversions/PersistenceConverters.cs` |
| Instanciação das entidades ricas | `Persistence/DomainConstructorBindingFactory.cs` |
| Migrations | `Persistence/Migrations/` (`InitialCreate`) |
| Seeder idempotente | `Persistence/EfCatalogSeeder.cs` (reaproveita os dados de `InMemoryCatalogSeeder`) |
| Registro de DI | `Extensions/InfrastructureServiceExtensions.cs` → `AddYupAcheiPostgres(...)` |
| Factory para `dotnet ef` | `Persistence/YupAcheiDbContextFactory.cs` |

### Comportamento na inicialização (`Program.cs`)

- **Connection string configurada** (`ConnectionStrings:DefaultConnection` com valor real):
  registra o DbContext e os repositórios EF (substituindo os em memória).
  - Em **Development**: aplica migrations pendentes (`MigrateAsync`) e executa o seeder.
  - Fora de Development: migrations **não** são aplicadas automaticamente (use `dotnet ef database update`
    ou um passo de deploy); o seed só roda se `Database:SeedOnStartup=true`.
- **Connection string vazia ou com o placeholder `<SUPABASE_DB_URL>`**: a API continua funcionando com os
  repositórios **em memória** e loga um aviso. É isso que os testes de integração usam.

## Schema

Enums são gravados como `integer` (valores definidos no Domain). Nomes em `snake_case`
(`EFCore.NamingConventions` + nomes explícitos nas configurations).

### `places`

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | uuid PK | |
| `name`, `description`, `recommended_by` | text | obrigatórios |
| `slug` | text | **UNIQUE** (`ix_places_slug`), sempre minúsculo |
| `category` | int | `PlaceCategory` (1 Cafés … 6 Esportes) |
| `kind` | int | `PlaceKind` (1 Público, 2 Comercial) |
| `average_rating` | float8 | |
| `review_count` | int | |
| `is_sponsored`, `is_active`, `is_open_24_hours` | bool | |
| `status` | int | `PublicationStatus` (1 Em revisão, 2 Aprovado, 3 Rejeitado) |
| `notes` | text null | |
| `updated_at` | timestamptz | |
| `address_street` | text null | owned `Address` |
| `address_number` | text | `"s/n"` quando ausente |
| `address_neighborhood` | text null | |
| `address_region` | int null | `UrbanRegion` |
| `address_city` | text | |
| `address_state` | char(2) | |
| `address_zip_code`, `address_complement` | text null | |
| `coordinates_latitude`, `coordinates_longitude` | float8 | owned `GeoCoordinates` |
| `price_range_min_amount`, `price_range_max_amount` | numeric(12,2) | owned `PriceRange` |
| `price_range_currency` | char(3) | |
| `links_google_maps_url`, `links_instagram_handle`, `links_whatsapp_number`, `links_phone`, `links_email`, `links_website_url` | text null | owned `UsefulLinks` |
| `verification_is_address_verified`, `verification_is_schedule_verified`, `verification_are_coordinates_verified` | bool | owned `PlaceVerification` |
| `verification_sources` | text[] | lista vazia `{}` quando não houver fontes (NOT NULL: o Domain nunca usa `null`) |
| `verification_notes` | text null | |
| `opening_hours` | jsonb | `WeeklySchedule` → `[{"dayOfWeek":2,"openTime":"10:00:00","closeTime":"22:00:00"}]` (`dayOfWeek`: 0 = domingo) |
| `vibe_tags` | text[] | campo privado `_vibeTags` |
| `photos` | jsonb | campo privado `_photos` → `[{"url":"…","altText":"…","isCover":true}]` |

Índices: `ix_places_slug` (unique), `ix_places_category`, `ix_places_status_is_active`.

### `partners`

| Coluna | Tipo |
|---|---|
| `id` | uuid PK |
| `name`, `avatar_url` | text |
| `social_network` | int (`SocialNetwork`) |
| `social_profile_url` | text null |
| `is_active` | bool |

### `partner_reviews`

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | uuid PK | |
| `place_id` | uuid | FK `places(id)` **ON DELETE CASCADE** (coleção privada `_partnerReviews`) |
| `partner_id` | uuid | FK `partners(id)` **ON DELETE RESTRICT** |
| `badge_or_score` | text | |
| `short_comment` | varchar(200) | `PartnerReview.MaxShortCommentLength` |
| `is_featured` | bool | |

### `events`

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | uuid PK | |
| `slug` | text | **UNIQUE** |
| `is_simulated`, `is_active`, `is_featured`, `is_sponsored` | bool | |
| `title`, `description` | text | |
| `category` | int | `PlaceCategory` (Cultura, Esportes, Música, Festas, Gastronomia, Teatro) |
| `start_date`, `end_date` | timestamptz | |
| `place_id` | uuid null | FK `places(id)` **ON DELETE RESTRICT** |
| `status` | int | `PublicationStatus` |
| `ticket_url` | text null | |
| `price_range_min_amount`, `price_range_max_amount` | numeric(12,2) | owned `PriceRange` |
| `price_range_currency` | char(3) | |
| `free_location` | jsonb null | `{"name","addressText","neighborhood","latitude","longitude"}` |
| `organizer` | jsonb null | `{"name","publicContact","isVerified"}` |
| `vibe_tags` | text[] | |
| `photos` | jsonb | |

A regra "`place_id` **XOR** `free_location`" é garantida pelo Domain (`Event.CreateForPlace` / `CreateForFreeLocation`).

### Decisões técnicas relevantes

- **Entidades ricas sem construtor vazio**: `Place`, `Event` e `PartnerReview` só têm construtores que recebem
  value objects/navegações, que o EF não consegue vincular. Em vez de alterar o Domain, a `DomainConstructorBindingFactory`
  cria a instância sem executar construtor e o EF hidrata propriedades e *backing fields* (`_vibeTags`, `_photos`,
  `_partnerReviews`, auto-properties somente leitura). Value objects e `Partner` continuam usando o construtor normal.
- **Datas**: o Npgsql só grava `DateTimeOffset` em UTC. Gravamos em UTC e devolvemos no fuso de Porto Velho (UTC-4, sem
  horário de verão), mantendo o mesmo formato de saída da API (`2026-10-24T19:00:00-04:00`).
- **Filtros**: critérios escalares (status, categoria, região, bairro via `ILIKE`, nota mínima, datas, gratuidade) rodam no SQL;
  busca textual que inclui tags, filtro por tags e "aberto agora" (regra de domínio) rodam em memória sobre o resultado já filtrado —
  mesma semântica dos repositórios em memória. Para o volume do MVP isso é adequado.

## Configurar o Supabase

1. Crie um projeto em <https://supabase.com/dashboard> (região sugerida: `South America (São Paulo)`), defina e **guarde a senha do banco**.
2. Em **Project Settings → Database → Connection string**, copie a string de conexão:
   - **Direct connection** (`db.<ref>.supabase.co:5432`) — requer IPv6; ou
   - **Session pooler** (`aws-0-<região>.pooler.supabase.com:5432`, usuário `postgres.<ref>`) — recomendado se a rede não tiver IPv6.
   - Evite o *Transaction pooler* (porta `6543`) com EF Core/migrations.
3. A API aceita os dois formatos:
   - URI: `postgresql://postgres.<ref>:<SENHA>@aws-0-sa-east-1.pooler.supabase.com:5432/postgres`
     (convertida automaticamente; `SSL Mode=Require` por padrão)
   - ADO.NET: `Host=…;Port=5432;Database=postgres;Username=…;Password=…;SSL Mode=Require`

### Onde colocar a connection string (nunca commitar o valor real)

`appsettings.Development.json` é versionado e contém **apenas** o placeholder `<SUPABASE_DB_URL>`. Use uma das opções:

```bash
# Opção 1 — variável de ambiente (recomendado; vale para dev, CI e produção)
export ConnectionStrings__DefaultConnection="postgresql://postgres.<ref>:<SENHA>@aws-0-sa-east-1.pooler.supabase.com:5432/postgres"

# Opção 2 — user-secrets (somente máquina local)
cd backend/src/YupAchei.API
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "<string real>"
```

Também é possível usar `appsettings.Local.json` / `appsettings.Production.json`: o `.gitignore` já ignora
`appsettings.*.json` (exceto `appsettings.json` e `appsettings.Development.json`).

## Migrations

Instale a ferramenta uma vez: `dotnet tool install --global dotnet-ef --version 10.0.15`.

Comandos executados a partir de `backend/`:

```bash
# Criar uma nova migration (não precisa de banco: usa a YupAcheiDbContextFactory)
dotnet ef migrations add InitialCreate --project src/YupAchei.Infrastructure --startup-project src/YupAchei.API -o Persistence/Migrations

# Aplicar no banco (precisa da connection string real na variável de ambiente)
export ConnectionStrings__DefaultConnection="<string real>"
dotnet ef database update --project src/YupAchei.Infrastructure --startup-project src/YupAchei.API

# Gerar SQL idempotente (útil para colar no SQL Editor do Supabase)
dotnet ef migrations script --idempotent --project src/YupAchei.Infrastructure --startup-project src/YupAchei.API -o migrate.sql
```

A migration `InitialCreate` **já está no repositório**; para o primeiro setup basta `database update`
(ou subir a API em Development, que aplica as migrations sozinha). O histórico fica em `__ef_migrations_history`.

## ⚠️ Row Level Security (RLS) no Supabase

O Supabase expõe as tabelas do schema `public` pela API REST/PostgREST com a chave `anon`. A API .NET conecta com o
usuário `postgres` (ignora RLS), mas **tabelas sem RLS ficam graváveis por qualquer pessoa com a chave anon**.
Para o MVP, escolha uma opção no SQL Editor:

```sql
-- Recomendado: habilitar RLS e permitir apenas LEITURA pública
alter table public.places          enable row level security;
alter table public.partners        enable row level security;
alter table public.partner_reviews enable row level security;
alter table public.events          enable row level security;
alter table public.__ef_migrations_history enable row level security; -- sem policies = sem acesso via anon

create policy "public read places"          on public.places          for select using (true);
create policy "public read partners"        on public.partners        for select using (true);
create policy "public read partner_reviews" on public.partner_reviews for select using (true);
create policy "public read events"          on public.events          for select using (true);
```

Desativar RLS (`alter table … disable row level security`) também funciona para a API, mas deixa as tabelas
abertas para escrita via PostgREST — só use em projetos de teste.

## CORS em produção

As origens permitidas vêm de `Cors:AllowedOrigins`. Em produção, crie `backend/src/YupAchei.API/appsettings.Production.json`
(ignorado pelo git) ou use variáveis de ambiente no provedor de hospedagem:

```json
{
  "ConnectionStrings": { "DefaultConnection": "" },
  "Cors": { "AllowedOrigins": [ "https://www.yupachei.com.br", "https://yupachei.com.br" ] },
  "Database": { "SeedOnStartup": false }
}
```

```bash
ConnectionStrings__DefaultConnection="<string real>"
Cors__AllowedOrigins__0="https://www.yupachei.com.br"
Cors__AllowedOrigins__1="https://yupachei.com.br"
Database__SeedOnStartup=true   # apenas no primeiro deploy, para popular o catálogo
```

## Validação local (sem Supabase)

```bash
docker run -d --name yupachei-pg -e POSTGRES_PASSWORD=localdev -p 5432:5432 postgres:16
export ConnectionStrings__DefaultConnection="Host=localhost;Database=yupachei;Username=postgres;Password=localdev"
cd backend && dotnet run --project src/YupAchei.API   # aplica migrations + seed em Development
```
