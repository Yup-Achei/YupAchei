import { lazy, Suspense } from 'react'

import type { Coordinates } from '@/features/places/places'

// O Leaflet tem ~150 kB; fica fora do bundle inicial.
const PlaceMap = lazy(() =>
  import('@/features/places/components/PlaceMap').then((module) => ({
    default: module.PlaceMap,
  })),
)

interface LazyPlaceMapProps {
  coordenadas: Coordinates
  label: string
  className: string
}

export function LazyPlaceMap(props: LazyPlaceMapProps) {
  return (
    <Suspense
      fallback={
        <div
          className={`animate-pulse rounded-2xl bg-brand-light ${props.className}`}
        />
      }
    >
      <PlaceMap {...props} />
    </Suspense>
  )
}
