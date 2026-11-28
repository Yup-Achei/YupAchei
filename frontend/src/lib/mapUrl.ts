import type { Coordinates } from '@/features/places/places'

/** Google Maps na coordenada, ou `null` sem coordenadas. */
export function buildMapUrl(coordenadas: Coordinates | null): string | null {
  return coordenadas
    ? `https://www.google.com/maps/search/?api=1&query=${coordenadas.lat},${coordenadas.lng}`
    : null
}
