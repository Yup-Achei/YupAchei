import { describe, expect, it } from 'vitest'

import type { FavoriteEntry } from '@/features/favorites/favoritesStore'
import { resolveFavorites } from '@/features/favorites/resolveFavorites'

const now = new Date('2026-12-16T15:00:00-04:00')
const salvoEm = '2026-12-16T10:00:00Z'

describe('resolveFavorites', () => {
  it('troca ids por itens do catálogo, na ordem salva', () => {
    const entries: FavoriteEntry[] = [
      { tipo: 'evento', id: 'evt-002', salvoEm },
      { tipo: 'local', id: 'loc-001', salvoEm },
    ]

    const items = resolveFavorites(entries, now)

    expect(items.map((item) => `${item.tipo}:${item.id}`)).toEqual(['evento:evt-002', 'local:loc-001'])
    expect(items[0]).toMatchObject({ event: { titulo: 'Cinema ao Ar Livre' } })
    expect(items[1]).toMatchObject({ place: { nome: 'Complexo da Estrada de Ferro Madeira-Mamoré' } })
  })

  it('deixa de fora evento encerrado e itens que saíram do catálogo', () => {
    const entries: FavoriteEntry[] = [
      { tipo: 'evento', id: 'evt-001', salvoEm },
      { tipo: 'evento', id: 'evt-999', salvoEm },
      { tipo: 'local', id: 'loc-999', salvoEm },
      { tipo: 'local', id: 'loc-001', salvoEm },
    ]

    expect(resolveFavorites(entries, now).map((item) => item.id)).toEqual(['loc-001'])
  })
})
