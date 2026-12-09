import 'leaflet/dist/leaflet.css'

import { divIcon } from 'leaflet'
import { MapContainer, Marker, useMapEvents } from 'react-leaflet'

import { BrandTileLayer } from '@/features/places/components/BrandTileLayer'
import type { CoordinatesDto } from '@/types/api'

const pickerPin = divIcon({
  className: '',
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  html: `
    <svg viewBox="0 0 36 44" class="size-full drop-shadow-md" aria-hidden="true">
      <path d="M18 1C8.6 1 1 8.6 1 18c0 12.4 17 25 17 25s17-12.6 17-25C35 8.6 27.4 1 18 1Z" fill="#863bff" stroke="#fff" stroke-width="2"/>
      <circle cx="18" cy="18" r="6" fill="#fff"/>
    </svg>
  `,
})

interface MapClickHandlerProps {
  onPick: (coords: CoordinatesDto) => void
}

function MapClickHandler({ onPick }: MapClickHandlerProps) {
  useMapEvents({
    click(e) {
      onPick({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      })
    },
  })
  return null
}

interface AdminCoordinatePickerProps {
  value: CoordinatesDto
  onChange: (coords: CoordinatesDto) => void
  label?: string
}

export function AdminCoordinatePicker({
  value,
  onChange,
  label = 'Selecionar localização no mapa',
}: AdminCoordinatePickerProps) {
  const center: [number, number] = [value.lat, value.lng]

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Latitude
          <input
            type="number"
            step="0.000001"
            value={value.lat}
            onChange={(e) => onChange({ ...value, lat: Number(e.target.value) })}
            className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Longitude
          <input
            type="number"
            step="0.000001"
            value={value.lng}
            onChange={(e) => onChange({ ...value, lng: Number(e.target.value) })}
            className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </label>
      </div>

      <div
        role="region"
        aria-label={label}
        className="isolate h-56 overflow-hidden rounded-2xl border border-gray-200 bg-gray-100"
      >
        <MapContainer center={center} zoom={14} scrollWheelZoom={false} className="size-full">
          <BrandTileLayer />
          <MapClickHandler onPick={onChange} />
          <Marker position={center} icon={pickerPin} />
        </MapContainer>
      </div>
      <p className="text-[11px] text-gray-500">
        Clique no mapa para posicionar o pino ou ajuste as coordenadas manualmente.
      </p>
    </div>
  )
}
