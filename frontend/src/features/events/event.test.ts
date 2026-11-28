import { describe, expect, it } from 'vitest'

import {
  filterEvents,
  findEvent,
  getEventLocationInfo,
  getEventVenue,
  listEventNeighborhoods,
  listEvents,
  listEventsByCategory,
} from '@/features/events/events'

const now = new Date('2026-12-16T15:00:00-04:00')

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
    expect(listEventsByCategory('cultura', '2026-12-19', now).map((event) => event.id)).toEqual([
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
        new Date('2026-12-19T10:00:00-04:00'),
      ).map((e) => e.id),
    ).toEqual(['evt-002'])
  })

  it('filtra por várias categorias ao mesmo tempo', () => {
    expect(filterEvents({ categorias: ['teatro', 'musica'] }, now).map((e) => e.id)).toEqual([
      'evt-005',
      'evt-007',
    ])
    expect(filterEvents({ categorias: [] }, now)).toEqual(listEvents(now))
    expect(filterEvents({}, now)).toEqual(listEvents(now))
  })

  it('busca a localização pelo nome do local ou bairro, sem diferenciar acentos', () => {
    expect(filterEvents({ local: 'olaria' }, now).map((e) => e.id)).toEqual([
      'evt-005',
      'evt-006',
      'evt-007',
    ])
    expect(filterEvents({ local: 'guapore' }, now).map((e) => e.id)).toEqual(['evt-005'])
    expect(filterEvents({ local: '  MIRANTES ' }, now).map((e) => e.id)).toEqual(['evt-008'])
    expect(filterEvents({ local: 'inexistente' }, now)).toEqual([])
  })

  it('combina categoria, data e localização', () => {
    expect(
      filterEvents({ categorias: ['cultura'], date: '2027-01-10' }, now).map((e) => e.id),
    ).toEqual(['evt-004'])
    expect(
      filterEvents({ categorias: ['cultura', 'teatro'], local: 'olaria' }, now).map((e) => e.id),
    ).toEqual(['evt-005'])
  })

  it('reúne endereço, coordenadas e link do local cadastrado', () => {
    const event = findEvent('evt-002', now)
    if (!event) throw new Error('Evento evt-002 não encontrado')

    expect(getEventVenue(event)).toEqual({
      nome: "Praça das Três Caixas d'Água",
      bairro: 'Centro',
      endereco: 'Rua Dom Pedro II, s/n · Centro, Porto Velho - RO',
      coordenadas: expect.objectContaining({ lat: expect.any(Number), lng: expect.any(Number) }),
      placeId: 'loc-002',
    })
  })

  it('usa o local livre sem link quando o evento não tem local cadastrado', () => {
    const event = findEvent('evt-008', now)
    if (!event) throw new Error('Evento evt-008 não encontrado')

    expect(getEventVenue(event)).toEqual({
      nome: 'Mirantes I, II e III',
      bairro: null,
      endereco: null,
      coordenadas: { lat: -8.759, lng: -63.911 },
      placeId: null,
    })
  })

  it('mostra "Local a confirmar" sem coordenadas quando o local não é encontrado', () => {
    const event = findEvent('evt-002', now)
    if (!event) throw new Error('Evento evt-002 não encontrado')

    expect(getEventVenue({ ...event, localId: 'loc-inexistente', localLivre: null })).toEqual({
      nome: 'Local a confirmar',
      bairro: null,
      endereco: null,
      coordenadas: null,
      placeId: null,
    })
  })
})
