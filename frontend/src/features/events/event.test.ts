import { describe, expect, it } from 'vitest'

import {
  findEvent,
  getEventLocationInfo,
  listEventNeighborhoods,
  listEvents,
  listEventsByCategory,
} from '@/features/events/events'

const now = new Date('2026-10-21T15:00:00-04:00')

describe('eventos', () => {
  it('esconde o evento que já terminou', () => {
    expect(listEvents(now).map((event) => event.id)).toEqual([
      'evt-002',
      'evt-003',
      'evt-004',
      'evt-005',
      'evt-006',
      'evt-007',
      'evt-008',
    ])
    expect(findEvent('evt-001', now)).toBeNull()
  })

  it('encontra o evento sem local cadastrado', () => {
    expect(findEvent('evt-008', now)).toMatchObject({
      titulo: 'Forró nos Mirantes',
      localId: null,
      localLivre: { nome: 'Mirantes I, II e III' },
    })
  })

  it('filtra os eventos da categoria pela data', () => {
    expect(listEventsByCategory('cultura', '2026-10-24', now).map((event) => event.id)).toEqual([
      'evt-002',
    ])
  })

  it('resolve nome e bairro tanto de localId quanto de localLivre', () => {
    const linked = findEvent('evt-002', now)
    const free = findEvent('evt-008', now)

    if (!linked || !free) {
      throw new Error('Eventos de teste não encontrados')
    }

    expect(getEventLocationInfo(linked)).toEqual({
      nome: "Praça das Três Caixas d'Água",
      bairro: 'Centro',
    })
    expect(getEventLocationInfo(free)).toEqual({
      nome: 'Mirantes I, II e III',
      bairro: null,
    })
  })

  it('lista bairros e filtra eventos por bairro e atalhos de data', () => {
    expect(listEventNeighborhoods('cultura', now)).toEqual(['Caiari', 'Centro'])
    expect(listEventsByCategory('cultura', { bairro: 'Centro' }, now).map((e) => e.id)).toEqual([
      'evt-002',
    ])
    expect(listEventsByCategory('cultura', { date: 'fim-de-semana' }, now).map((e) => e.id)).toEqual([
      'evt-002',
    ])
    expect(
      listEventsByCategory(
        'cultura',
        { date: 'hoje' },
        new Date('2026-10-24T10:00:00-04:00'),
      ).map((e) => e.id),
    ).toEqual(['evt-002'])
  })
})
