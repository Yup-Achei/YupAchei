import { useSyncExternalStore } from 'react'

import {
  getFavorites,
  subscribeFavorites,
  toggleFavorite,
  type FavoriteEntry,
  type FavoriteType,
} from '@/features/favorites/favoritesStore'

interface Favorites {
  entries: readonly FavoriteEntry[]
  isFavorite: (tipo: FavoriteType, id: string) => boolean
  toggleFavorite: (tipo: FavoriteType, id: string) => void
}

/** Favoritos sincronizados entre todas as telas (e abas) abertas. */
export function useFavorites(): Favorites {
  const entries = useSyncExternalStore(subscribeFavorites, getFavorites, getFavorites)

  return {
    entries,
    isFavorite: (tipo, id) => entries.some((entry) => entry.tipo === tipo && entry.id === id),
    toggleFavorite: (tipo, id) => toggleFavorite(tipo, id),
  }
}
