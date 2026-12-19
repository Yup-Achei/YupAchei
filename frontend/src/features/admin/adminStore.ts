import { getAdminKey } from '@/features/admin/adminAuth'
import { ApiClientError } from '@/services/apiClient'
import {
  createAdminEvent,
  createAdminPlace,
  fetchAdminEventById,
  fetchAdminEvents,
  fetchAdminPlaceById,
  fetchAdminPlaces,
  updateAdminEvent,
  updateAdminEventStatus,
  updateAdminPlace,
  updateAdminPlaceStatus,
} from '@/services/adminCatalogService'
import type {
  EventDto,
  PlaceDto,
  UpsertEventRequestDto,
  UpsertPlaceRequestDto,
} from '@/types/api'

function requireAdminKey(): string {
  const key = getAdminKey()
  if (!key) {
    throw new ApiClientError('Sessão administrativa expirada. Faça login novamente.', 401)
  }
  return key
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toUpsertPlaceRequest(place: PlaceDto): UpsertPlaceRequestDto {
  return {
    name: place.name,
    slug: place.slug.trim() || slugify(place.name),
    categoryId: place.categoryId,
    kind: place.kind,
    description: place.description,
    address: {
      ...place.address,
      street: place.address.street?.trim() || null,
      neighborhood: place.address.neighborhood?.trim() || null,
      zipCode: place.address.zipCode?.trim() || null,
    },
    coordinates: place.coordinates,
    priceRange: place.priceRange,
    isOpen24Hours: place.isOpen24Hours,
    openingHours: place.openingHours,
    notes: place.notes?.trim() || null,
    tags: place.tags,
    contact: {
      instagram: place.contact.instagram?.trim() || null,
      whatsApp: place.contact.whatsApp?.trim() || null,
      phone: place.contact.phone?.trim() || null,
      email: place.contact.email?.trim() || null,
      website: place.contact.website?.trim() || null,
    },
    images: {
      main: place.images.main.trim(),
      gallery: place.images.gallery.map((u) => u.trim()).filter(Boolean),
    },
    recommendedBy: place.recommendedBy.trim() || null,
    isSponsored: place.isSponsored,
    status: place.status,
    verification: place.verification,
  }
}

function toUpsertEventRequest(event: EventDto): UpsertEventRequestDto {
  return {
    title: event.title,
    slug: event.slug.trim() || slugify(event.title),
    categoryId: event.categoryId,
    description: event.description,
    startDate: event.startDate,
    endDate: event.endDate,
    placeId: event.placeId,
    freeLocation: event.freeLocation
      ? {
          ...event.freeLocation,
          name: event.freeLocation.name.trim(),
          addressText: event.freeLocation.addressText?.trim() || null,
          neighborhood: event.freeLocation.neighborhood?.trim() || null,
        }
      : null,
    priceRange: event.priceRange,
    ticketUrl: event.ticketUrl?.trim() || null,
    image: event.image.trim() || null,
    organizer: event.organizer?.name.trim()
      ? {
          name: event.organizer.name.trim(),
          publicContact: event.organizer.publicContact?.trim() || null,
          isVerified: event.organizer.isVerified,
        }
      : null,
    tags: event.tags,
    isFeatured: event.isFeatured,
    isSponsored: event.isSponsored,
    status: event.status,
  }
}

export async function listAdminPlaces(signal?: AbortSignal): Promise<PlaceDto[]> {
  return fetchAdminPlaces(requireAdminKey(), undefined, signal)
}

export async function getAdminPlaceById(
  id: string,
  signal?: AbortSignal,
): Promise<PlaceDto | null> {
  try {
    return await fetchAdminPlaceById(requireAdminKey(), id, signal)
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return null
    }
    throw error
  }
}

export async function saveAdminPlace(place: PlaceDto): Promise<PlaceDto> {
  const key = requireAdminKey()
  const payload = toUpsertPlaceRequest(place)
  if (place.id) {
    return updateAdminPlace(key, place.id, payload)
  }
  return createAdminPlace(key, payload)
}

export async function toggleAdminPlaceStatus(place: PlaceDto): Promise<PlaceDto> {
  const nextStatus = place.status === 'aprovado' ? 'em_revisao' : 'aprovado'
  return updateAdminPlaceStatus(requireAdminKey(), place.id, nextStatus)
}

export async function listAdminEvents(signal?: AbortSignal): Promise<EventDto[]> {
  return fetchAdminEvents(requireAdminKey(), undefined, signal)
}

export async function getAdminEventById(
  id: string,
  signal?: AbortSignal,
): Promise<EventDto | null> {
  try {
    return await fetchAdminEventById(requireAdminKey(), id, signal)
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return null
    }
    throw error
  }
}

export async function saveAdminEvent(event: EventDto): Promise<EventDto> {
  const key = requireAdminKey()
  const payload = toUpsertEventRequest(event)
  if (event.id) {
    return updateAdminEvent(key, event.id, payload)
  }
  return createAdminEvent(key, payload)
}

export async function toggleAdminEventStatus(event: EventDto): Promise<EventDto> {
  const nextStatus = event.status === 'aprovado' ? 'em_revisao' : 'aprovado'
  return updateAdminEventStatus(requireAdminKey(), event.id, nextStatus)
}
