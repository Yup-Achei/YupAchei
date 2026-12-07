import { TileLayer } from 'react-leaflet'

// Tiles públicos do OSM: a política de uso não cobre tráfego alto. Trocar antes de produção (docs/development/mapa.md).
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Mapa de fundo com a paleta da marca, usado por todos os mapas do app. */
export function BrandTileLayer() {
  return (
    <TileLayer
      url={TILE_URL}
      attribution={TILE_ATTRIBUTION}
      // Ordem importa: o sépia dá cor ao cinza e o hue-rotate leva essa cor para o lilás da marca.
      className="[filter:grayscale(1)_sepia(0.35)_hue-rotate(220deg)_saturate(1.4)_brightness(1.04)]"
    />
  )
}
