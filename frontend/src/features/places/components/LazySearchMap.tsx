import { lazy, Suspense } from 'react'

import type { SearchMapProps } from '@/features/places/components/SearchMap'

// Mesmo motivo do `LazyPlaceMap`: o Leaflet fica fora do bundle inicial.
const SearchMap = lazy(() =>
  import('@/features/places/components/SearchMap').then((module) => ({
    default: module.SearchMap,
  })),
)

export function LazySearchMap(props: SearchMapProps) {
  return (
    <Suspense
      fallback={<div className={`animate-pulse rounded-2xl bg-brand-light ${props.className}`} />}
    >
      <SearchMap {...props} />
    </Suspense>
  )
}
