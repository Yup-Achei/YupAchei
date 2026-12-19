import { findEvent, listEvents, type Event } from '@/features/events/events'
import { ApiClientError, apiGet } from '@/services/apiClient'
import { mapEventDtoToEvent } from '@/services/mappers/eventMapper'
import type { EventDto } from '@/types/api'

export interface EventSearchApiCriteria {
  search?: string
  region?: string
  tags?: string
  freeOnly?: boolean
}

export async function fetchEvents(
  criteria?: EventSearchApiCriteria,
  signal?: AbortSignal,
): Promise<readonly Event[]> {
  try {
    const dtos = await apiGet<EventDto[]>('events', {
      params: {
        search: criteria?.search,
        region: criteria?.region,
        tags: criteria?.tags,
        freeOnly: criteria?.freeOnly,
      },
      signal,
    })
    return dtos.map(mapEventDtoToEvent)
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return []
    }
    return listEvents()
  }
}

export async function fetchEventByIdOrSlug(
  idOrSlug: string,
  signal?: AbortSignal,
): Promise<Event | null> {
  try {
    const dto = await apiGet<EventDto>(`events/${encodeURIComponent(idOrSlug)}`, {
      signal,
    })
    return mapEventDtoToEvent(dto)
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return null
    }
    if (error instanceof ApiClientError && error.status === 404) {
      return null
    }
    return findEvent(idOrSlug)
  }
}
