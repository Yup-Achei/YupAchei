# Diretrizes para o Frontend (React + TypeScript / Vite)

Este documento complementa o [AGENTS.md](../AGENTS.md) da raiz com diretrizes específicas para o frontend do **YupAchei** e serve como guia direto para agentes de código e desenvolvedores.

---

## 1. Estrutura de Diretórios e Responsabilidades

A estrutura modular em `frontend/src/` organiza a aplicação de forma desacoplada:

- `src/app/`: Configurações globais da aplicação (`router.tsx` e `routes.tsx`).
- `src/pages/`: Uma tela por rota (`HomePage`, `CategoryPage`, `EventsPage`, `PlaceDetailPage`, `EventDetailPage`, `FavoritesPage`, `SearchPage`) e subpasta `src/pages/admin/` para o painel administrativo (`/admin/*`, carregado sob demanda com `lazy`).
- `src/features/`: Módulos de domínio funcional (`admin`, `categories`, `cities`, `events`, `favorites`, `neighborhoods`, `places`, `tags`), com seus próprios componentes (`PlaceCard.tsx`, `EventCard.tsx`), ícones (`categoryIcons.ts`) e regras (`openingStatus.ts`).
- `src/components/layout/`: Casca compartilhada (`AppLayout.tsx` e dropdown customizado `CitySelect.tsx`).
- `src/components/ui/`: Peças visuais padronizadas (KAN-64). `styles.ts` (`buttonClassName` com variantes `primary`/`soft`/`outline` e tamanhos `sm`/`md`/`lg`; `sectionTitleClassName`; `cardClassName`, `listCardClassName`, `panelClassName`), `EmptyState`, `LoadMoreIndicator`, `SectionHeader`, `PageHero` e `FadeInImage` (foto que surge ao carregar). Animações (KAN-65) são utilitários do `index.css` (`animate-fade-up`, `animate-fade-in`, `animate-slide-down`, `animate-pop` com `hooks/usePopAnimation`) e ficam desligadas com `prefers-reduced-motion`. Use-as em vez de reescrever classes de botão, título de seção, estado vazio ou indicador de carregamento.
- `src/components/filters/`: `FilterPanel` (com `FilterGroup` e `FilterCheckbox`), o painel de filtros compartilhado por `/eventos` e `/busca`: coluna fixa no desktop e recolhível no celular.
- `src/hooks/`: Hooks utilitários compartilhados (`useCatalog.ts`, `useDocumentTitle.ts`, `useInfiniteList.ts` e `useMediaQuery.ts`).
- `src/mocks/`: JSONs de categorias, locais, eventos, tags e bairros sincronizados com o Confluence (usados como fallback offline e em testes). Todo bairro usado em `locais.json` e `eventos.json` deve estar escrito como no `bairros.json` (o teste de `features/neighborhoods` falha se não estiver); grafias alternativas vindas de fontes externas entram em `variantes`.
- `src/services/` e `src/types/`: Clientes HTTP (`apiClient.ts`, `placesService.ts`, `eventsService.ts`, `categoriesService.ts`, `adminCatalogService.ts`), mappers (`services/mappers/`) e contratos da API `.NET 10` (`types/api.ts`).

O estilo usa **Tailwind CSS 4** com tokens de marca e regras tipográficas em `src/index.css`. O alias `@/` aponta para `src/`.

---

## 2. Padrão Visual do Template (`template.png`) — Regras Obrigatórias

O `template.png` fica no Drive do projeto (não é versionado). Ao criar ou editar qualquer tela, mantenha fidelidade estrita ao padrão já estabelecido na Home e no `AppLayout`:

1. **Tipografia (`Plus Jakarta Sans Variable`):**
   - Já importada localmente em `src/index.css` via `@fontsource-variable/plus-jakarta-sans`.
   - `h1`, `h2` e `h3` possuem `letter-spacing` negativo automático no `@layer base` (`-0.03em` para `h1`, `-0.025em` para `h2`/`h3`).
   - Rótulos de navegação, botões e filtros usam `font-semibold` (inativos) e `font-bold` (ativos).
2. **Identidade & Cores:**
   - Marca: `text-brand` / `bg-brand` (`#863bff`), `hover:bg-brand-hover` (`#722fe0`), `bg-brand-light` (`#f3ebff`).
   - Logo: Ícone SVG com degradê `#9d4edd` → `#7209b7` e pin branco vazado (`fillRule="evenodd"`), separado do texto por `gap-1` (`4px`), onde `"Yup"` é `#1e1b4b` e `"Achei"` é `text-brand`.
   - Favicon: `public/favicon.svg` usa o ícone oficial do pin da marca.
3. **Cabeçalho & Navegação Responsiva (`AppLayout.tsx`):**
   - Controles do topo (`CitySelect` e botão `Buscar`) possuem altura idêntica **`h-8` (`32px` / `size-8`)**.
   - **Mobile (`< 768px`):** Barra fixa inferior (`md:hidden`) com `Início` (`/`), `Eventos` (`/eventos`) e `Favoritos` (`/favoritos`). Só entra no menu item que leva a uma tela (KAN-71): `Yupy AI`, `Seguindo` e `Perfil` voltam quando tiverem página.
   - **Desktop (`>= 768px`):** Barra inferior oculta e navegação renderizada no cabeçalho (`hidden md:flex`).
4. **Ícone de Favoritos Unificado:**
   - Sempre usar o ícone **`Heart`** (`lucide-react`) tanto na barra de navegação quanto nos botões de salvar dentro dos cards e páginas de detalhe (nunca misturar com `Bookmark`).
5. **Carrosséis Horizontais:**
   - Usar a classe `.scroll-brand` (definida em `src/index.css`) com `pb-4` para exibir a barra de scroll fina e arredondada nas cores da marca, e largura fixa nos itens (`w-[108px] shrink-0`) para não truncar rótulos.
6. **Título da Página & Paginação em Feed:**
   - Toda página deve chamar `useDocumentTitle('Nome da Página')` (`src/hooks/useDocumentTitle.ts`).
   - Listagens longas em estilo feed devem usar `useInfiniteList(items, pageSize)` (`src/hooks/useInfiniteList.ts`).

Consulte [docs/architecture/frontend.md](../docs/architecture/frontend.md) para o detalhamento completo de cada componente.

---

## 3. Padrões de TypeScript e Qualidade

1. **Strict Mode Obrigatório:** `strict: true`, zero `any`.
2. **Node no WSL:** Usar Node 20+ / 24 (`~/.nvm/versions/node/v24.16.0/bin`) para rodar Vite 8 / Vitest 4.
3. **Comandos de Validação Obrigatórios:**

```bash
npm run build   # Typecheck (tsc -b) + build Vite
npm run lint    # oxlint (0 warnings, 0 errors)
npm test        # Suíte Vitest + Testing Library
```
