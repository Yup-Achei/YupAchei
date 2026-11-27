# 0004. Mapa no Frontend com Leaflet e Tiles do OpenStreetMap

Date: 2026-11-17
Status: Accepted

## Context

A tela de detalhe do local (KAN-36) precisa de um mapa embutido com o pin na cor da marca, além do botão `Ver no mapa`. A tela de busca (`/busca`, telas 3 e 4 do `template.png`) vai precisar do mesmo mapa com vários pins. O frontend não tinha nenhuma biblioteca de mapa.

Opções avaliadas:
1. **Leaflet + `react-leaflet`:** leve (~45 kB gzip), tiles raster, pin em HTML/SVG próprio.
2. **MapLibre GL:** vetorial, permite estilizar ruas e rios na paleta da marca, mas é mais pesado e exige um provedor de estilo/tiles vetoriais.
3. **Iframe do OpenStreetMap:** sem dependência, mas sem controle do pin nem das cores.

O mapa base claro da CARTO (`basemaps.cartocdn.com`) foi testado e passou a exigir chave de API.

## Decision

1. Usar **`leaflet` + `react-leaflet`** no componente `src/features/places/components/PlaceMap.tsx`, reaproveitável na `/busca`.
2. Usar os **tiles públicos do OpenStreetMap** (`tile.openstreetmap.org`) com o crédito obrigatório no rodapé do mapa.
3. Aplicar a paleta da marca sem provedor pago: filtro CSS nos tiles (`grayscale` → `sepia` → `hue-rotate` para o lilás) e pin SVG próprio em `#863bff`.
4. Carregar o mapa sob demanda (`React.lazy`), para o Leaflet não entrar no bundle inicial.

## Consequences

- **Custo zero e sem chave** durante o MVP; o mapa fica coerente com a identidade visual.
- **Bundle:** o Leaflet fica num chunk separado (~153 kB, ~45 kB gzip), baixado só nas telas com mapa.
- **Limite de uso:** a política de tiles do OpenStreetMap não cobre tráfego alto. Antes de produção com volume, trocar `TILE_URL` por um provedor com chave (Stadia, MapTiler, CARTO com chave ou tiles próprios). A troca é local ao `PlaceMap`. Checklist e explicação para o time em [docs/development/mapa.md](../../development/mapa.md).
- **Estilo por filtro:** o filtro CSS tinge o mapa inteiro (inclusive rios e parques) e não permite esconder elementos do mapa base, como a linha de trem. Um estilo fino por camada exigiria migrar para tiles vetoriais (MapLibre).

## Alternativa Avaliada: MapLibre GL + OpenFreeMap

Durante a KAN-36 foi feito um teste A/B com um mapa vetorial (`maplibre-gl` + estilo Positron do [OpenFreeMap](https://openfreemap.org)). Ficamos com o Leaflet por ser mais leve; a alternativa fica registrada para quando o visual pesar mais que o tamanho do bundle.

- **Vantagens:** gratuito, sem chave e sem limite de acessos declarado; estilo por camada (dá para esconder as camadas `railway*` e recolorir ruas, água e parques com a paleta da marca); zoom e texto nítidos em qualquer tela.
- **Desvantagens:** chunk de ~1 MB contra ~45 kB gzip do Leaflet; usa WebGL e um Web Worker (no Vite, o worker precisa ser registrado com `setWorkerUrl` importando `maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url`); o OpenFreeMap também é mantido por doações, sem SLA.
- **Como reativar:** instalar `maplibre-gl`, criar um componente com a mesma interface do `PlaceMap` (`coordenadas`, `label`, `className`) e trocar o `lazy` em `PlaceDetailPage.tsx`. O componente do teste não foi versionado.
- **Quando reconsiderar:** se o mapa virar peça central (tela `/busca` com muitos pins) ou se o time quiser um estilo de marca sem filtro CSS.
