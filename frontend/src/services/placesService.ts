import { findPlace, listPlaces, type Place } from '@/features/places/places'
import { ApiClientError, apiGet } from '@/services/apiClient'
import { mapPlaceDtoToPlace } from '@/services/mappers/placeMapper'
import type { PlaceDto } from '@/types/api'

export interface PlaceSearchCriteria {
  search?: string
  category?: string
  region?: string
  neighborhood?: string
  tags?: string
  openNow?: boolean
  minRating?: number
}

export async function fetchPlaces(
  criteria?: PlaceSearchCriteria,
  signal?: AbortSignal,
): Promise<readonly Place[]> {
  try {
    const dtos = await apiGet<PlaceDto[]>('places', {
      params: {
        search: criteria?.search,
        category: criteria?.category,
        region: criteria?.region,
        neighborhood: criteria?.neighborhood,
        tags: criteria?.tags,
        openNow: criteria?.openNow,
        minRating: criteria?.minRating,
      },
      signal,
    })
    return dtos.map(mapPlaceDtoToPlace)
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return []
    }
    // Fallback resiliente para os mocks
    const fallback = listPlaces()
    if (criteria?.category) {
      return fallback.filter((p) => p.categoriaId === criteria.category)
    }
    return fallback
  }
}

export async function fetchPlaceByIdOrSlug(
  idOrSlug: string,
  signal?: AbortSignal,
): Promise<Place | null> {
  try {
    const dto = await apiGet<PlaceDto>(`places/${encodeURIComponent(idOrSlug)}`, {
      signal,
    })
    return mapPlaceDtoToPlace(dto)
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return null
    }
    if (error instanceof ApiClientError && error.status === 404) {
      return null
    }
    // Fallback resiliente para mocks
    return findPlace(idOrSlug)
  }
}
