import 'leaflet/dist/leaflet.css'

import { divIcon, type DivIcon, type LatLngTuple } from 'leaflet'
import { useCallback, useEffect, useState } from 'react'
import { MapContainer, Marker, useMap } from 'react-leaflet'

import { findCategory, listCategories } from '@/features/categories/categories'
import { getCategoryIcon } from '@/features/categories/categoryIcons'
import { BrandTileLayer } from '@/features/places/components/BrandTileLayer'
import type { Place } from '@/features/places/places'

/** Pin na cor da categoria, com o ícone dela; o selecionado fica maior. */
function categoryPin(categoryId: string, glyph: string, selected: boolean): DivIcon {
  const color = findCategory(categoryId)?.cor ?? '#863bff'
  const [width, height] = selected ? [48, 58] : [36, 44]

  return divIcon({
    className: '',
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    html: `
      <svg viewBox="0 0 36 44" class="size-full drop-shadow-md" aria-hidden="true">
        <path d="M18 1C8.6 1 1 8.6 1 18c0 12.4 17 25 17 25s17-12.6 17-25C35 8.6 27.4 1 18 1Z" fill="${color}" stroke="#fff" stroke-width="2"/>
        ${glyph}
      </svg>
    `,
  })
}

/**
 * O Leaflet recebe o pin como texto. Em vez de levar o `react-dom/server` para o navegador,
 * desenha os ícones escondidos uma vez e copia o SVG de cada um.
 */
function useCategoryGlyphs() {
  const [glyphs, setGlyphs] = useState<Record<string, string>>({})

  const collect = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      setGlyphs(
        Object.fromEntries(
          [...node.children].map((svg) => [svg.getAttribute('data-category'), svg.outerHTML]),
        ),
      )
    }
  }, [])

  const sprite = (
    <div ref={collect} hidden>
      {listCategories('local').map(({ id }) => {
        const Icon = getCategoryIcon(id)
        return <Icon key={id} data-category={id} x={10} y={10} size={16} color="#fff" />
      })}
    </div>
  )

  return { glyphs, sprite }
}

function toPoint({ coordenadas }: Place): LatLngTuple {
  return [coordenadas.lat, coordenadas.lng]
}

const fitOptions = { padding: [40, 40] as [number, number], maxZoom: 16 }

/** Reenquadra o mapa quando o conjunto de resultados muda (não a cada pin tocado). */
function FitToPlaces({ places }: { places: readonly Place[] }) {
  const map = useMap()
  const key = places.map((place) => place.id).join()

  useEffect(() => {
    map.fitBounds(places.map(toPoint), fitOptions)
    // `places` é um array novo a cada render; `key` representa o conteúdo dele.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key])

  return null
}

export interface SearchMapProps {
  /** Ao menos um local. */
  places: readonly Place[]
  selectedId: string | null
  onSelect: (id: string) => void
  className?: string
}

export function SearchMap({ places, selectedId, onSelect, className = '' }: SearchMapProps) {
  const { glyphs, sprite } = useCategoryGlyphs()

  return (
    <div
      role="region"
      aria-label="Mapa dos resultados"
      // `isolate` prende os z-index internos do Leaflet (400+) abaixo do cabeçalho fixo.
      className={`isolate overflow-hidden rounded-2xl border border-brand-light bg-brand-light ${className}`}
    >
      {sprite}
      <MapContainer
        bounds={places.map(toPoint)}
        boundsOptions={fitOptions}
        scrollWheelZoom={false}
        className="size-full"
      >
        <BrandTileLayer />
        <FitToPlaces places={places} />
        {places.map((place) => (
          <Marker
            key={place.id}
            position={toPoint(place)}
            icon={categoryPin(
              place.categoriaId,
              glyphs[place.categoriaId] ?? '',
              place.id === selectedId,
            )}
            title={place.nome}
            zIndexOffset={place.id === selectedId ? 1000 : 0}
            eventHandlers={{
              click: () => onSelect(place.id),
              keypress: () => onSelect(place.id),
            }}
          />
        ))}
      </MapContainer>
    </div>
  )
}
