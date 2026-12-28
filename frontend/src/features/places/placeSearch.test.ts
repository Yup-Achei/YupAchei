import { describe, expect, it } from 'vitest'

import {
  emptySearchFilters,
  parseSearchParams,
  searchPlaces,
  toSearchParams,
  type PlaceSearchFilters,
} from '@/features/places/placeSearch'
import { listPlaces, type Place } from '@/features/places/places'

const base = listPlaces()[0]

function place(id: string, changes: Partial<Place> = {}): Place {
  return {
    ...base,
    id,
    nome: id,
    categoriaId: 'bares',
    endereco: { ...base.endereco, bairro: 'Centro' },
    faixaPreco: 1,
    aberto24h: false,
    horarios: [],
    tags: [],
    ...changes,
  }
}

// 07/12/2026 é segunda-feira.
const mondayAfternoon = new Date(2026, 11, 7, 15, 0)

function search(places: Place[], filters: Partial<PlaceSearchFilters>): string[] {
  return searchPlaces(places, { ...emptySearchFilters, ...filters }, mondayAfternoon).map(
    (result) => result.id,
  )
}

describe('searchPlaces', () => {
  it('sem filtros devolve todos os locais', () => {
    expect(search([place('a'), place('b')], {})).toEqual(['a', 'b'])
  })

  it('busca o texto no nome e no bairro, sem diferenciar acentos nem maiúsculas', () => {
    const places = [
      place('a', { nome: 'Café Madeira' }),
      place('b', { endereco: { ...base.endereco, bairro: 'Cuniã' } }),
      place('c', { endereco: { ...base.endereco, bairro: null } }),
    ]

    expect(search(places, { q: ' CAFE ' })).toEqual(['a'])
    expect(search(places, { q: 'cunia' })).toEqual(['b'])
  })

  it('aceita qualquer uma das categorias escolhidas', () => {
    const places = [
      place('a', { categoriaId: 'bares' }),
      place('b', { categoriaId: 'cultura' }),
      place('c', { categoriaId: 'esportes' }),
    ]

    expect(search(places, { categorias: ['bares', 'cultura'] })).toEqual(['a', 'b'])
  })

  it('filtra por bairro e por faixa de preço, inclusive gratuito', () => {
    const places = [
      place('a', { faixaPreco: 0 }),
      place('b', { faixaPreco: 2 }),
      place('c', { faixaPreco: 0, endereco: { ...base.endereco, bairro: 'Olaria' } }),
    ]

    expect(search(places, { bairro: 'Centro', preco: 0 })).toEqual(['a'])
  })

  it('filtra pelo período do dia em que o local funciona', () => {
    const places = [
      place('manha', { horarios: [{ dia: 'ter', abre: '08:00', fecha: '12:00' }] }),
      place('tarde', { horarios: [{ dia: 'qua', abre: '13:00', fecha: '18:00' }] }),
      place('noite', { horarios: [{ dia: 'sex', abre: '19:00', fecha: '02:00' }] }),
      place('sempre', { aberto24h: true }),
      place('sem-horario'),
    ]

    expect(search(places, { periodo: 'manha' })).toEqual(['manha', 'sempre'])
    expect(search(places, { periodo: 'tarde' })).toEqual(['tarde', 'sempre'])
    expect(search(places, { periodo: 'noite' })).toEqual(['noite', 'sempre'])
  })

  it('mostra só os abertos agora', () => {
    const places = [
      place('aberto', { horarios: [{ dia: 'seg', abre: '10:00', fecha: '22:00' }] }),
      place('fechado', { horarios: [{ dia: 'seg', abre: '18:00', fecha: '22:00' }] }),
    ]

    expect(search(places, { abertoAgora: true })).toEqual(['aberto'])
  })

  it('mostra só os que têm estacionamento', () => {
    const places = [place('a', { tags: ['estacionamento'] }), place('b')]

    expect(search(places, { estacionamento: true })).toEqual(['a'])
  })
})

describe('filtros na URL', () => {
  const filled: PlaceSearchFilters = {
    indicacao: true,
    avaliados: true,
    noturna: true,
    arlivre: true,
    q: 'café',
    categorias: ['bares', 'cultura'],
    bairro: 'Centro',
    preco: 0,
    periodo: 'noite',
    abertoAgora: true,
    estacionamento: true,
  }

  it('grava e lê os mesmos filtros', () => {
    const params = new URLSearchParams(toSearchParams(filled).toString())

    expect(parseSearchParams(params)).toEqual(filled)
  })

  it('deixa a URL vazia quando não há filtro', () => {
    expect(toSearchParams(emptySearchFilters).toString()).toBe('')
  })

  it('ignora valores inválidos digitados na URL', () => {
    const params = new URLSearchParams('categoria=nada&preco=9&periodo=x&abertos=sim')

    expect(parseSearchParams(params)).toEqual(emptySearchFilters)
  })

  it('não confunde preço vazio com gratuito', () => {
    expect(parseSearchParams(new URLSearchParams('preco=')).preco).toBeNull()
  })
})
