# Arquitetura e Padrão Visual do Frontend — YupAchei (Handoff Cursor)

O frontend do **YupAchei** é construído com **React 19**, **TypeScript 6 (`strict`)**, **Vite 8**, **Tailwind CSS 4** e **Lucide React**, adotando uma arquitetura modular orientada a funcionalidades (*Feature-driven*).

As cores e a fonte da marca são tokens em `src/index.css` (`@theme`), que geram utilitários nativos como `bg-brand`, `text-brand` e `bg-brand-light`. Não há `tailwind.config.js`. O alias `@/` aponta para `src/`.

---

## 1. Organização dos Diretórios (`src/`)

- **`app/`:** Configuração global do aplicativo (`router.tsx` e `routes.tsx`).
- **`pages/`:** Uma tela por rota (`HomePage`, `CategoryPage`, `EventsPage`, `PlaceDetailPage`, `EventDetailPage`, `SearchPage`).
- **`features/`:** Módulos funcionais do domínio (`categories`, `cities`, `events`, `places`, `tags`), contendo regras de negócio, mapeamentos de ícones/cores e componentes próprios (`PlaceCard.tsx`).
- **`components/layout/`:** Casca compartilhada (`AppLayout.tsx`, `CitySelect.tsx`).
- **`hooks/`:** Hooks reutilizáveis (`useDocumentTitle.ts` para título dinâmico por rota; `useInfiniteList.ts` para paginação em feed com `IntersectionObserver`).
- **`mocks/`:** JSONs de categorias, locais, eventos e tags sincronizados com o Confluence.
- **`services/` & `types/`:** Camada para integração HTTP com o backend `.NET 10` (`YupAchei.API`).

---

## 2. Design System & Padrão do Template (`template.png`)

Todas as telas subsequentes (Detalhe do Local, Mapa/Busca, Filtros, Eventos) devem obedecer rigorosamente aos seguintes padrões extraídos e calibrados a partir do mockup oficial:

### 2.1. Tipografia & Espaçamento Entre Letras (`src/index.css`)
- **Família Tipográfica:** `'Plus Jakarta Sans Variable'` (empacotada localmente via `@fontsource-variable/plus-jakarta-sans` para funcionamento offline no PWA).
- **Tracking (Letter-spacing) em Títulos:**
  - `h1`: `letter-spacing: -0.03em` (`font-extrabold`)
  - `h2` e `h3`: `letter-spacing: -0.025em` (`font-bold`)
  - Logo `"YupAchei"`: `tracking-tighter` (`-0.05em`), `font-extrabold`
  - Corpo de texto, chips e labels: espaçamento normal (`0em`), pesos `font-semibold` (600) para elementos de navegação/botões e `font-bold` (700) para destaques/ativos.

### 2.2. Tokens de Cores (`@theme`)
| Token / Utilitário | Hexadecimal | Uso Principal |
|---|---|---|
| `--color-brand` (`bg-brand`, `text-brand`) | `#863bff` | Cor primária da marca, links ativos, CTAs principais, badges de categoria |
| `--color-brand-hover` (`hover:bg-brand-hover`) | `#722fe0` | Estado hover de elementos primários e thumb da scrollbar |
| `--color-brand-light` (`bg-brand-light`) | `#f3ebff` | Fundo de item selecionado no menu desktop/select, trilha da scrollbar |
| Degradê do Pin da Marca | `#9d4edd` → `#7209b7` | Ícone oficial da logo e `public/favicon.svg` |
| Texto `"Yup"` da Logo | `#1e1b4b` | Contraste escuro ao lado de `"Achei"` (`#863bff`) |
| Status Aberto / Fechado | `#10b981` (`emerald-500`) / `#f43f5e` (`rose-500`) | Ponto colorido nos badges `Aberto agora` e `Fechado` |

### 2.3. Cabeçalho (`AppLayout.tsx` + `CitySelect.tsx`)
- **Logo:** Ícone SVG isolado (`size-9`, `rx="14"`, degradê `#9d4edd` → `#7209b7`) com pin branco vazado no ponto central via `fillRule="evenodd"`, separado do texto por `gap-1` (`4px`).
- **Texto da Logo:** `<span className="sr-only">YupAchei</span>` para leitores de tela/testes + `<span aria-hidden="true">Yup<span className="text-brand">Achei</span></span>`.
- **Simetria de Altura nos Controles do Topo:** Tanto o seletor de cidade (`CitySelect`) quanto o botão circular de busca têm exatamente **`h-8` (`32px` / `size-8`)**.
- **Dropdown de Cidades (`CitySelect.tsx`):** Menu customizado acessível (`role="listbox"`, `role="option"`, fecha com `Escape` e clique fora), substituindo o `<select>` nativo. Dados em `src/features/cities/cities.ts`.

### 2.4. Navegação Responsiva (Mobile vs. Desktop)
- **Mobile (`< 768px`):** Barra inferior fixa (`BottomNav` com `md:hidden`), 4 colunas (`Início`, `Eventos`, `Favoritos`, `Perfil`), peso `font-semibold` nos inativos e `font-bold text-brand` no ativo.
- **Desktop (`>= 768px`):** A barra inferior desaparece e os mesmos 4 itens (`navItems`) são exibidos no cabeçalho (`hidden md:flex`).

### 2.5. Hero Banner (`HomePage.tsx`)
- Container `rounded-3xl`, altura mínima `min-h-[200px] sm:min-h-[240px]`, alinhamento na base (`flex flex-col justify-end`), paddings calibrados (`px-3.5 pt-20 pb-2.5 sm:px-5 sm:pb-4`).
- Imagem de fundo (`src/assets/hero-restaurante.jpg`) com overlay em degradê vertical (`bg-linear-to-t from-slate-950/90 via-slate-950/45 to-slate-950/5`).
- Barra de busca interna em formato pílula (`h-10 rounded-full bg-white pr-3 pl-4 shadow-md`), com ícone `Search` à esquerda e link `SlidersHorizontal` limpo à direita.

### 2.6. Carrossel de Categorias e Barra de Scroll Customizada
- Cards com largura fixa `w-[108px] shrink-0` (`rounded-2xl border border-gray-100 bg-white px-2 py-3 shadow-xs`), garantindo que o nome da categoria nunca fique truncado.
- Ícones mapeados em `src/features/categories/categoryIcons.ts` dentro de caixas coloridas (`size-11 rounded-xl`).
- Rolagem horizontal visível estilizada com a classe utilitária `.scroll-brand` (`height: 6px`, trilha `#f3ebff`, thumb `#863bff`, `pb-4` de respiro entre os cards e a barra).

### 2.7. Cards de Locais (`PlaceCard.tsx`) & Favoritos
- Proporção da imagem `aspect-[4/3]` com zoom suave no hover (`group-hover:scale-105`).
- **Topo esquerdo da imagem:** Badge da categoria (`rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand`).
- **Topo direito da imagem:** Botão de favorito circular (`size-7 rounded-full bg-white/90`) usando o ícone **`Heart`** (mesmo ícone de coração do menu `Favoritos`).
- **Base esquerda da imagem:** Status de funcionamento calculado por `getPlaceOpenStatus()` (`src/features/places/openingStatus.ts`) com ponto verde/vermelho.
- **Rodapé do card:** Bairro com ícone `MapPin` à esquerda e horário do dia com `Clock` à direita.

### 2.8. Paginação em Feed (`useInfiniteList.ts`) & Título da Aba (`useDocumentTitle.ts`)
- **Feed Infinito:** A Home exibe lotes de 6 locais (`PLACES_PAGE_SIZE = 6`) e carrega o próximo lote automaticamente ao rolar até o elemento sentinela (`IntersectionObserver` com `rootMargin: '240px'`). Em ambientes sem `IntersectionObserver`, renderiza a lista completa como fallback seguro.
- **Título por Rota:** Toda página chama `useDocumentTitle(titulo)` no topo do componente, atualizando `document.title` para `"<Página> | YupAchei"` (ou `"YupAchei | Lugares e eventos em Porto Velho"` na Home).

---

## 3. Próximas Telas para Continuar no Cursor

1. **Detalhe do Local (`/local/:id` — `PlaceDetailPage.tsx`) — Tela 2 do `template.png`:**
   - Hero de foto no topo com botões circulares de voltar (`ChevronLeft`), favoritar (`Heart`) e compartilhar (`Share2`).
   - Badge da categoria sobre a foto, título `h1`, badge `Aberto agora` + horário, endereço com `MapPin` e descrição.
   - Chips de comodidades (`tags`), CTA roxo em largura total `Ver no mapa`, galeria horizontal `Fotos`, tabela `Horários de funcionamento` (Segunda a Domingo) e botão fixo/inferior `Adicionar aos favoritos` com `Heart`.
2. **Busca, Mapa e Modal de Filtros (`/busca` — `SearchPage.tsx`) — Telas 3 e 4 do `template.png`:**
   - Barra de busca no topo + visão de mapa com pins coloridos por categoria + bottom sheet com contador de locais e cards horizontais compactos.
   - Modal/gaveta de `Filtros`: seleção de categorias em grid 2 colunas com check roxo, seletor de bairro, chips de faixa de preço (`Todos`, `Até R$ 50`, etc.), horário, toggles (`Apenas abertos agora`, `Com estacionamento`) e CTA `Aplicar filtros`.
3. **Aba de Eventos (`/eventos` — `EventsPage.tsx`):**
   - A rota `/eventos` já está criada e ligada ao menu; basta substituir o placeholder pela listagem usando `listEvents()` e `listEventsByCategory()`.
