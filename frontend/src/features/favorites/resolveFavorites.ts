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
): FavoriteItem[] {
  const items: FavoriteItem[] = []

  for (const entry of entries) {
    if (entry.tipo === 'local') {
      const place = findPlace(entry.id)
      if (place) {
        items.push({ tipo: 'local', id: entry.id, place })
      }
    } else {
      const event = findEvent(entry.id, now)
      if (event) {
        items.push({ tipo: 'evento', id: entry.id, event })
      }
    }
  }

  return items
}
