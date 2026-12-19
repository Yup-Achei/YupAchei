import {
  apiGet,
  apiPatch,
  apiPost,
  apiPostFormData,
  apiPut,
  resolveApiAssetUrl,
} from '@/services/apiClient'
import type {
  EventDto,
  MediaUploadResponseDto,
  PlaceDto,
  UpsertEventRequestDto,
  UpsertPlaceRequestDto,
} from '@/types/api'

const ADMIN_KEY_HEADER = 'X-Admin-Key'

function authHeaders(adminKey: string): Record<string, string> {
  return { [ADMIN_KEY_HEADER]: adminKey }
}

function normalizePlaceImages(place: PlaceDto): PlaceDto {
  return {
    ...place,
    images: {
      main: resolveApiAssetUrl(place.images.main),
      gallery: place.images.gallery.map(resolveApiAssetUrl),
    },
  }
}

function normalizeEventImage(event: EventDto): EventDto {
  return {
    ...event,
    image: resolveApiAssetUrl(event.image),
  }
}

export async function verifyAdminSession(adminKey: string, signal?: AbortSignal): Promise<void> {
  await apiPost<{ authenticated: boolean }>('admin/session/verify', undefined, {
    headers: authHeaders(adminKey),
    signal,
  })
}

export async function fetchAdminPlaces(
  adminKey: string,
  filters?: { search?: string; category?: string; neighborhood?: string; status?: string },
  signal?: AbortSignal,
): Promise<PlaceDto[]> {
  const places = await apiGet<PlaceDto[]>('admin/places', {
    headers: authHeaders(adminKey),
    params: filters,
    signal,
  })
  return places.map(normalizePlaceImages)
}

export async function fetchAdminPlaceById(
  adminKey: string,
  id: string,
  signal?: AbortSignal,
): Promise<PlaceDto> {
  const place = await apiGet<PlaceDto>(`admin/places/${encodeURIComponent(id)}`, {
    headers: authHeaders(adminKey),
    signal,
  })
  return normalizePlaceImages(place)
}

export async function createAdminPlace(
  adminKey: string,
  payload: UpsertPlaceRequestDto,
): Promise<PlaceDto> {
  const place = await apiPost<PlaceDto>('admin/places', payload, {
    headers: authHeaders(adminKey),
  })
  return normalizePlaceImages(place)
}

export async function updateAdminPlace(
  adminKey: string,
  id: string,
  payload: UpsertPlaceRequestDto,
): Promise<PlaceDto> {
  const place = await apiPut<PlaceDto>(`admin/places/${encodeURIComponent(id)}`, payload, {
    headers: authHeaders(adminKey),
  })
  return normalizePlaceImages(place)
}

export async function updateAdminPlaceStatus(
  adminKey: string,
  id: string,
  status: 'aprovado' | 'em_revisao',
): Promise<PlaceDto> {
  const place = await apiPatch<PlaceDto>(
    `admin/places/${encodeURIComponent(id)}/status`,
    { status },
    { headers: authHeaders(adminKey) },
  )
  return normalizePlaceImages(place)
}

export async function fetchAdminEvents(
  adminKey: string,
  filters?: { search?: string; category?: string; status?: string },
  signal?: AbortSignal,
): Promise<EventDto[]> {
  const events = await apiGet<EventDto[]>('admin/events', {
    headers: authHeaders(adminKey),
    params: filters,
    signal,
  })
  return events.map(normalizeEventImage)
}

export async function fetchAdminEventById(
  adminKey: string,
  id: string,
  signal?: AbortSignal,
): Promise<EventDto> {
  const event = await apiGet<EventDto>(`admin/events/${encodeURIComponent(id)}`, {
    headers: authHeaders(adminKey),
    signal,
  })
  return normalizeEventImage(event)
}

export async function createAdminEvent(
  adminKey: string,
  payload: UpsertEventRequestDto,
): Promise<EventDto> {
  const event = await apiPost<EventDto>('admin/events', payload, {
    headers: authHeaders(adminKey),
  })
  return normalizeEventImage(event)
}

export async function updateAdminEvent(
  adminKey: string,
  id: string,
  payload: UpsertEventRequestDto,
): Promise<EventDto> {
  const event = await apiPut<EventDto>(`admin/events/${encodeURIComponent(id)}`, payload, {
    headers: authHeaders(adminKey),
  })
  return normalizeEventImage(event)
}

export async function updateAdminEventStatus(
  adminKey: string,
  id: string,
  status: 'aprovado' | 'em_revisao',
): Promise<EventDto> {
  const event = await apiPatch<EventDto>(
    `admin/events/${encodeURIComponent(id)}/status`,
    { status },
    { headers: authHeaders(adminKey) },
  )
  return normalizeEventImage(event)
}

export async function uploadAdminMedia(adminKey: string, file: File): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await apiPostFormData<MediaUploadResponseDto>('admin/media', formData, {
    headers: authHeaders(adminKey),
  })
  return resolveApiAssetUrl(response.url)
}
