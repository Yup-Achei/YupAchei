import { findEvent, type Event } from '@/features/events/events'
import type { FavoriteEntry } from '@/features/favorites/favoritesStore'
import { findPlace, type Place } from '@/features/places/places'

export type FavoriteItem =
  | { tipo: 'local'; id: string; place: Place }
  | { tipo: 'evento'; id: string; event: Event }

/**
 * Troca os ids salvos pelos itens do catálogo, mantendo a ordem (mais recente primeiro).
 * Evento encerrado ou item que saiu do catálogo fica de fora; o id continua salvo.
 */
export function resolveFavorites(
  entries: readonly FavoriteEntry[],
  now = new Date(),
  availablePlaces?: readonly Place[],
  availableEvents?: readonly Event[],
): FavoriteItem[] {
  const items: FavoriteItem[] = []

  for (const entry of entries) {
    if (entry.tipo === 'local') {
      const place = availablePlaces
        ? availablePlaces.find((p) => p.id === entry.id || p.slug === entry.id) ?? null
        : findPlace(entry.id)
      if (place) {
        items.push({ tipo: 'local', id: entry.id, place })
      }
    } else {
      const event = availableEvents
        ? availableEvents.find(
            (e) =>
              (e.id === entry.id || e.slug === entry.id) &&
              e.status === 'aprovado' &&
              new Date(e.fim) >= now,
          ) ?? null
        : findEvent(entry.id, now)
      if (event) {
        items.push({ tipo: 'evento', id: entry.id, event })
      }
    }
  }

  return items
}
