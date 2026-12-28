# Arquitetura e Padrão Visual do Frontend — YupAchei

O frontend do **YupAchei** é construído com **React 19**, **TypeScript 6 (`strict`)**, **Vite 8**, **Tailwind CSS 4** e **Lucide React**, adotando uma arquitetura modular orientada a funcionalidades (*Feature-driven*).

As cores e a fonte da marca são tokens em `src/index.css` (`@theme`), que geram utilitários nativos como `bg-brand`, `text-brand` e `bg-brand-light`. Não há `tailwind.config.js`. O alias `@/` aponta para `src/`.

---

## 1. Organização dos Diretórios (`src/`)

- **`app/`:** Configuração global do aplicativo (`router.tsx` e `routes.tsx`).
- **`pages/`:** Uma tela por rota (`HomePage`, `CategoryPage`, `EventsPage`, `PlaceDetailPage`, `EventDetailPage`, `FavoritesPage`, `SearchPage`).
- **`features/`:** Módulos funcionais do domínio (`categories`, `cities`, `events`, `favorites`, `places`, `tags`), contendo regras de negócio, mapeamentos de ícones/cores e componentes próprios (ex.: `PlaceCard.tsx`, `EventCard.tsx`, `DatePicker.tsx`).
- **`components/layout/`:** Casca compartilhada (`AppLayout.tsx`, `CitySelect.tsx`).
- **`components/ui/`:** Padrão visual compartilhado (KAN-64): classes de botão (`buttonClassName`: primário, suave, contorno; alturas 32/40/44 px), título de seção, superfícies de card e painel (`styles.ts`), além de `EmptyState` (lista vazia e conteúdo inexistente; `NotFoundState` é um atalho dele), `LoadMoreIndicator` (sentinela do feed), `SectionHeader` e `PageHero` (Home e Eventos).
- **Animações (KAN-65):** só CSS, definidas no `@theme` do `index.css`: entrada dos cards (`animate-fade-up`), troca de tela (`animate-fade-in` no `AppLayout`, reiniciada pelo caminho), painel de filtros do celular (`animate-slide-down`) e "pulo" do coração ao salvar (`animate-pop` via `usePopAnimation`). Fotos dos cards e do hero usam `FadeInImage`; as dos cards carregam sob demanda (`loading="lazy"`). Com `prefers-reduced-motion: reduce`, animações e transições ficam praticamente instantâneas.
- **`hooks/`:** Hooks reutilizáveis (`useDocumentTitle.ts` para título dinâmico por rota; `useInfiniteList.ts` para paginação em feed com `IntersectionObserver`; `useMediaQuery.ts` para escolher o layout por largura).
- **`lib/`:** Utilitários sem domínio (`oneOf.ts`).
- **`pwa/`:** Registro do service worker (`registerServiceWorker.ts`).
- **`mocks/`:** JSONs de categorias, locais, eventos e tags sincronizados com o Confluence.
- **`services/` & `types/`:** Reservadas para a integração HTTP com o backend `.NET 10` (`YupAchei.API`, KAN-33). Hoje estão vazias: as telas leem os mocks pelas `features/`.

---

## 2. Design System & Padrão do Template (`template.png`)

O `template.png` não é versionado: fica no Drive do projeto.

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
- **Mobile (`< 768px`):** Barra inferior fixa (`md:hidden`), 6 colunas (`Início`, `Eventos`, `Favoritos`, `Yupy AI`, `Seguindo`, `Perfil`), peso `font-semibold` nos inativos e `font-bold text-brand` no ativo.
- **Desktop (`>= 768px`):** A barra inferior desaparece e os mesmos 6 itens (`navItems`) são exibidos no cabeçalho (`hidden md:flex`); os ícones aparecem a partir de `lg`.
- **Itens sem tela:** só `Início` e `Eventos` navegam; os outros quatro ainda são botões sem ação.
- **Pendência:** com 6 itens, o cabeçalho fica apertado em tablet e em 1024px (`Yupy AI` quebra em duas linhas).
- **Largura do conteúdo:** cabeçalho e página usam `max-w-4xl`, `lg:max-w-6xl` e `xl:max-w-7xl`.

### 2.5. Hero Banner (`HomePage.tsx`)
- Container `rounded-3xl`, altura mínima `min-h-[200px] sm:min-h-[240px]`, alinhamento na base (`flex flex-col justify-end`), paddings calibrados (`px-3.5 pt-20 pb-2.5 sm:px-5 sm:pb-4`); altura, textos e busca crescem em `md` e `lg`.
- Imagem de fundo (`src/assets/heroRestaurante.ts`: WebP em 768px e 1376px, escolhido pelo navegador com `srcSet`) com overlay em degradê vertical (`PageHero` com `tone="brand"` e `size="lg"`, o mesmo tom e altura do banner da Busca).
- Barra de busca interna em formato pílula (`h-10 rounded-full bg-white pr-3 pl-4 shadow-md`), com ícone `Search` à esquerda e link `SlidersHorizontal` limpo à direita.

### 2.6. Carrossel de Categorias e Barra de Scroll Customizada
- Cards com largura fixa `w-[108px] shrink-0` (`rounded-2xl border border-gray-100 bg-white px-2 py-3 shadow-xs`), garantindo que o nome da categoria nunca fique truncado. A partir de `md` viram uma grade de 6 colunas, sem rolagem.
- Ícones mapeados em `src/features/categories/categoryIcons.ts` dentro de caixas coloridas (`size-11 rounded-xl`).
- Rolagem horizontal visível estilizada com a classe utilitária `.scroll-brand` (`height: 6px`, trilha `#f3ebff`, thumb `#863bff`, `pb-4` de respiro entre os cards e a barra).

### 2.7. Cards de Locais (`PlaceCard.tsx`) & Favoritos
- Proporção da imagem `aspect-[4/3]` com zoom suave no hover (`group-hover:scale-105`).
- **Topo esquerdo da imagem:** Badge da categoria (`rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand`).
- **Topo direito da imagem:** Botão de favorito circular (`FavoriteCardButton`, `size-7 rounded-full bg-white/90`) usando o ícone **`Heart`** (mesmo ícone de coração do menu `Favoritos`); preenchido na cor da marca quando o item está salvo.
- **Favoritos (provisório, KAN-63):** ficam no `localStorage` do navegador (chave `yupachei:favoritos:v1`) até existir a API (KAN-33). Todo acesso passa por `src/features/favorites/favoritesStore.ts`; telas usam o hook `useFavorites()`. Não sincroniza entre aparelhos e some se os dados do navegador forem limpos.
- **Base esquerda da imagem:** Status de funcionamento calculado por `getPlaceOpenStatus()` (`src/features/places/openingStatus.ts`) com ponto verde/vermelho.
- **Rodapé do card:** Bairro com ícone `MapPin` à esquerda e horário do dia com `Clock` à direita.

### 2.8. Paginação em Feed (`useInfiniteList.ts`) & Título da Aba (`useDocumentTitle.ts`)
- **Feed Infinito:** A Home exibe lotes de 6 locais (`PLACES_PAGE_SIZE = 6`) e carrega o próximo lote automaticamente ao rolar até o elemento sentinela (`IntersectionObserver` com `rootMargin: '240px'`). Em ambientes sem `IntersectionObserver`, renderiza a lista completa como fallback seguro.
- **Título por Rota:** Toda página chama `useDocumentTitle(titulo)` no topo do componente, atualizando `document.title` para `"<Página> | YupAchei"` (ou `"YupAchei | Lugares e eventos em Porto Velho"` na Home).

### 2.9. Detalhe do Local (`/local/:id` — `PlaceDetailPage.tsx`) — Tela 2 do `template.png`
- **Dois layouts:** a página guarda o estado (favorito, compartilhar, voltar) e entrega para `PlaceDetailMobile` ou `PlaceDetailDesktop` (`src/features/places/components/`). A escolha é feita por `useMediaQuery('(min-width: 1024px)')`, então só um é renderizado. Os blocos comuns (`PlaceMeta`, `PlaceAddress`, `PlaceTagList`, `OpeningHoursSection`, `PlaceContacts`, `LazyPlaceMap`) são compartilhados.
- **Celular e tablet (< 1024px), como no template:** foto `rounded-3xl` (`aspect-[4/3] sm:aspect-[16/7]`) com botões circulares `size-11 bg-white/90` (44px, para o toque) (voltar, favoritar com `aria-pressed`, compartilhar) e o selo da categoria (16px acima do cartão e alinhado ao texto dele); cartão branco `rounded-3xl` que sobe `-mt-10` sobre a foto, com dados, mapa, `Ver no mapa`, fotos em carrossel, horários, contato, quem indicou e favoritos.
- **Desktop (>= 1024px):** `Voltar`, depois categoria, título e resumo à esquerda com `Ver no mapa`, `Favoritar` e `Compartilhar` à direita; mosaico de fotos (`PlacePhotoMosaic`, `h-96`); abaixo, endereço, descrição, tags e `Como chegar` (mapa) à esquerda, e horários e contato em cartões numa coluna de `22rem` à direita.
- **Mosaico:** sem galeria, a foto principal ocupa a largura toda; com 1 foto extra, duas metades; com 2, a principal e duas empilhadas; com 3 ou mais, a principal, uma larga e duas pequenas (só as 3 primeiras aparecem; as demais, no visualizador).
- **Voltar e compartilhar:** voltar usa o histórico ou vai para `/` em acesso direto; compartilhar usa `navigator.share` e, sem ele, copia o link.
- **Resumo:** badge `Aberto agora`/`Fechado` de `getPlaceOpenStatus()` com o horário do dia, nota média com o total de avaliações (só quando `avaliacao.total > 0`) e faixa de preço em `$` (só quando `faixaPreco > 0`; o gratuito já vem como tag).
- **Comodidades:** no celular, uma linha com rolagem lateral (`.scroll-brand`); no desktop, quebram em linhas. Chips das `tags` com ícones de `src/features/tags/tagIcons.ts` (chave: campo `icone` de `tags.json`).
- **Mapa:** `PlaceMap` (`src/features/places/components/PlaceMap.tsx`, Leaflet + OpenStreetMap, ver [ADR 0004](decisions/0004-mapa-leaflet-openstreetmap.md); **pendência obrigatória antes de produção** em [docs/development/mapa.md](../development/mapa.md)) com tiles tingidos de lilás e pin SVG `#863bff`. Carregado com `React.lazy`; sem roda do mouse e, no celular, sem arraste com um dedo para não prender a rolagem.
- **Ver no mapa:** abre o Google Maps em nova aba pelas `coordenadas` do local.
- **Fotos:** `imagens.galeria`, em carrossel `.scroll-brand` no celular (a seção some se estiver vazia) e no mosaico no desktop.
- **Visualizador de fotos:** `PhotoViewer` (`<dialog>` modal nativo, sem biblioteca). Abre ao tocar ou clicar em qualquer foto, mostra a principal e toda a galeria sem corte, com contador, setas na tela e no teclado e deslize no celular. Fecha pelo X, por Esc ou clicando fora da foto, e o foco volta para a foto que o abriu. No desktop, com mais de 3 fotos na galeria, o mosaico mostra `Ver todas as N fotos`. O jsdom não tem `showModal`; o substituto fica em `src/test/setup.ts`.
- **Horários de funcionamento:** tabela de Segunda a Domingo; dia sem horário mostra `Fechado`, `aberto24h` mostra `Aberto 24h`, sem dados mostra `Horários não informados.`; `observacoes` aparecem logo abaixo. No celular aparece só o dia de hoje, com a semana num `<details>` (`Ver a semana`); no desktop, a tabela inteira.
- **Contato:** `PlaceContacts` (`src/features/places/components/PlaceContacts.tsx`) com Instagram, WhatsApp, telefone, e-mail e site; só os canais preenchidos aparecem e a seção some sem nenhum.
- **Indicado por:** campo `indicadoPor`.
- **Testes:** `PlaceDetailPage.test.tsx` (celular), `PlaceDetailPage.desktop.test.tsx` (com `matchMedia` simulado) `PlacePhotoMosaic.test.tsx` e `PhotoViewer.test.tsx`.
- **Fora da tela por falta de dado:** depoimentos de parceiros (RF03), que o mock não tem.
- **Favoritos:** no celular, o coração do topo e o botão no fim do cartão ficam sincronizados; no desktop, o botão `Favoritar`. O estado ainda é só da tela (sem persistência) até existir login (RF06).
- **Estado vazio:** id inexistente ou local fora de `aprovado` mostra `Local não encontrado` com link para o início.

### 2.10. Seções temáticas da Home (`HomePage.tsx`)
- Entre as categorias e o feed: `Indicações do Yup Achei` (locais patrocinados; sem nenhum, os mais bem avaliados), `Melhores avaliados`, `Vida Noturna` (bares ou música ao vivo) e `Passeios ao ar livre`. Cada uma mostra até 4 locais.
- Usam `HorizontalScrollSection` (`src/pages/home/`): carrossel `.scroll-brand` no celular e grade de 4 colunas a partir de `md`.

### 2.11. Categoria (`/categoria/:slug` — `CategoryPage.tsx`)
- Atende as categorias de local e de evento, com um cabeçalho temático e uma faixa de categorias para trocar sem voltar à Home.
- **Filtros na URL:** `?bairro=`, `?data=` e `?tipo=`. A data tem os atalhos `Todas`, `Hoje` e `Fim de semana`, além do `DatePicker` próprio; os cálculos usam o fuso `America/Porto_Velho`.
- **Abas** `Todos` / `Locais` / `Eventos` quando a categoria tem os dois tipos.
- Locais em `PlaceCard` com feed de 6 em 6 (`useInfiniteList`); eventos em `EventCard` (categoria, preço, bairro, data e hora).
- Sem resultado, mostra aviso com `Limpar filtros`; slug inexistente mostra `Categoria não encontrada`.

#### Destaques na Busca (`/busca`, KAN-70)
- O "Ver mais" e o "Ver todos" da Home abrem a Busca com um filtro marcado: `?indicacao=1`, `?avaliados=1`, `?noturna=1` ou `?arlivre=1`. O link só aparece quando a lista completa tem mais itens que os cards da seção; "Descubra" não tem link, porque a própria Home já lista todos os locais.
- Home e Busca usam as mesmas regras (`features/places/placeHighlights.ts`): mesmos itens e mesma ordem, sem o limite de quatro cards. Marcar mais de um destaque mostra só o que atende a todos.
- Vida noturna é a categoria `bares` ou a tag `musica-ao-vivo`; ao ar livre são `passeios` e `esportes` com a tag `ar-livre`.
