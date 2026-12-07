import 'leaflet/dist/leaflet.css'

import { Browser, divIcon } from 'leaflet'
import { MapContainer, Marker } from 'react-leaflet'

import { BrandTileLayer } from '@/features/places/components/BrandTileLayer'
import type { Coordinates } from '@/features/places/places'

// Ícone em HTML para não depender das imagens padrão do Leaflet, que o Vite não resolve.
const brandPin = divIcon({
  className: '',
  iconSize: [36, 44],
  iconAnchor: [18, 44],
  html: `
    <svg viewBox="0 0 36 44" class="size-full drop-shadow-md" aria-hidden="true">
      <path d="M18 1C8.6 1 1 8.6 1 18c0 12.4 17 25 17 25s17-12.6 17-25C35 8.6 27.4 1 18 1Z" fill="#863bff" stroke="#fff" stroke-width="2"/>
      <circle cx="18" cy="18" r="6" fill="#fff"/>
    </svg>
  `,
})

interface PlaceMapProps {
  coordenadas: Coordinates
  label: string
  zoom?: number
  className?: string
}

export function PlaceMap({
  coordenadas,
  label,
  zoom = 16,
  className = '',
}: PlaceMapProps) {
  const center: [number, number] = [coordenadas.lat, coordenadas.lng]

  return (
    <div
      role="region"
      aria-label={label}
      // `isolate` prende os z-index internos do Leaflet (400+) abaixo do cabeçalho fixo.
      className={`isolate overflow-hidden rounded-2xl border border-brand-light bg-brand-light ${className}`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        // No celular, arrastar com um dedo deve rolar a página, não o mapa.
        dragging={!Browser.mobile}
        attributionControl
        className="size-full"
      >
        <BrandTileLayer />
        <Marker position={center} icon={brandPin} keyboard={false} />
      </MapContainer>
    </div>
  )
}
