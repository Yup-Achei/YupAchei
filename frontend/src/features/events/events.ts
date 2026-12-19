import eventosJson from '@/mocks/eventos.json'

import { listCategories } from '@/features/categories/categories'
import { formatAddress } from '@/features/places/formatAddress'
import { places, type Coordinates, type Place } from '@/features/places/places'
import { findTag } from '@/features/tags/tags'
import { oneOf } from '@/lib/oneOf'
import { normalizeText } from '@/lib/normalizeText'

const eventStatuses = ['aprovado', 'em_revisao'] as const
const documentTypes = ['MEI', 'CNPJ'] as const
const currencies = ['BRL'] as const

export type EventStatus = (typeof eventStatuses)[number]
export type DocumentType = (typeof documentTypes)[number]
export type Currency = (typeof currencies)[number]

export interface FreePlace {
  nome: string
  endereco: string | null
  bairro: string | null
  coordenadas: Coordinates
}

export interface EventPrice {
  gratuito: boolean
  valorMinimo: number | null
  moeda: Currency
}

export interface Organizer {
  nome: string
  tipoDocumento: DocumentType
  documento: string
}

export interface Event {
  id: string
  slug: string
  simulado: boolean
  titulo: string
  categoriaId: string
  descricao: string
  inicio: string
  fim: string
  localId: string | null
  localLivre: FreePlace | null
  preco: EventPrice
  linkIngresso: string | null
  imagem: string
  organizador: Organizer
  tags: string[]
  destaque: boolean
  patrocinado: boolean
  status: EventStatus
}

function toEvent(event: (typeof eventosJson)[number]): Event {
  const categoria = listCategories('evento').find((item) => item.id === event.categoriaId)

  if (!categoria) {
    throw new Error(`Categoria de evento desconhecida: ${event.categoriaId}`)
  }

  for (const tagId of event.tags) {
    if (!findTag(tagId)) {
      throw new Error(`Tag de evento desconhecida: ${tagId}`)
    }
  }

  const hasPlace = event.localId !== null
  const hasFreePlace = event.localLivre !== null

  if (hasPlace === hasFreePlace) {
    throw new Error(`Evento ${event.id} precisa de localId ou localLivre`)
  }

  if (event.localId !== null && !places.some((place) => place.id === event.localId)) {
    throw new Error(`Local do evento desconhecido: ${event.localId}`)
  }

  return {
    ...event,
    categoriaId: categoria.id,
    status: oneOf(event.status, eventStatuses, 'Status de evento'),
    localLivre: event.localLivre,
    preco: {
      ...event.preco,
      moeda: oneOf(event.preco.moeda, currencies, 'Moeda'),
    },
    organizador: {
      ...event.organizador,
      tipoDocumento: oneOf(
        event.organizador.tipoDocumento,
        documentTypes,
        'Tipo de documento',
      ),
    },
  }
}

export const events: readonly Event[] = eventosJson.map(toEvent)

export function listEvents(now = new Date()): readonly Event[] {
  return events
    .filter((event) => event.status === 'aprovado' && new Date(event.fim) >= now)
    .sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0))
}

export function findEvent(id: string, now = new Date()): Event | null {
  return listEvents(now).find((event) => event.id === id) ?? null
}

export interface EventLocationInfo {
  nome: string
  bairro: string | null
}

export interface EventCategoryFilters {
  date?: string
  bairro?: string
}

/** Onde acontece o evento: local cadastrado (com link para o detalhe) ou local livre. */
export interface EventVenue extends EventLocationInfo {
  /** Endereço em uma linha; `null` quando o local livre não informa. */
  endereco: string | null
  coordenadas: Coordinates | null
  /** Id do local cadastrado, para o link `/local/:id`; `null` em local livre. */
  placeId: string | null
}

export function getEventVenue(event: Event, availablePlaces: readonly Place[] = places): EventVenue {
  if (event.localId !== null) {
    const place =
      availablePlaces.find((item) => item.id === event.localId) ??
      places.find((item) => item.id === event.localId)
    if (place) {
      return {
        nome: place.nome,
        bairro: place.endereco.bairro,
        endereco: formatAddress(place.endereco),
        coordenadas: place.coordenadas,
        placeId: place.id,
      }
    }
  }

  return {
    nome: event.localLivre?.nome ?? 'Local a confirmar',
    bairro: event.localLivre?.bairro ?? null,
    endereco: event.localLivre?.endereco ?? null,
    coordenadas: event.localLivre?.coordenadas ?? null,
    placeId: null,
  }
}

export function getEventLocationInfo(
  event: Event,
  availablePlaces: readonly Place[] = places,
): EventLocationInfo {
  const { nome, bairro } = getEventVenue(event, availablePlaces)
  return { nome, bairro }
}

export function listEventNeighborhoods(
  categoriaId: string,
  now = new Date(),
): string[] {
  const names = listEvents(now)
    .filter((event) => event.categoriaId === categoriaId)
    .map((event) => getEventLocationInfo(event).bairro)
    .filter((bairro): bairro is string => bairro !== null)

  return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

function dayKey(iso: string): string {
  return iso.slice(0, 10)
}

const portoVelhoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Porto_Velho',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function portoVelhoDayKey(date: Date): string {
  return portoVelhoDateFormatter.format(date)
}

function addDaysToDayKey(key: string, days: number): string {
  const utc = new Date(`${key}T12:00:00Z`)
  utc.setUTCDate(utc.getUTCDate() + days)
  return utc.toISOString().slice(0, 10)
}

function getDateRange(dateFilter: string, now: Date): { start: string; end: string } {
  const todayKey = portoVelhoDayKey(now)

  if (dateFilter === 'hoje') {
    return { start: todayKey, end: todayKey }
  }

  if (dateFilter === 'fim-de-semana') {
    const weekday = new Date(`${todayKey}T12:00:00Z`).getUTCDay()
    const satOffset = weekday === 0 ? -1 : 6 - weekday
    const sunOffset = weekday === 0 ? 0 : 7 - weekday
    return {
      start: addDaysToDayKey(todayKey, satOffset),
      end: addDaysToDayKey(todayKey, sunOffset),
    }
  }

  return { start: dateFilter, end: dateFilter }
}

export interface EventFilters extends EventCategoryFilters {
  /** Categorias aceitas; vazio ou ausente aceita todas. */
  categorias?: readonly string[]
  /** Texto livre comparado ao nome do local e ao bairro, sem diferenciar acentos. */
  local?: string
}

/** Eventos futuros aprovados que atendem a todos os filtros informados. */
export function filterEvents(
  filters: EventFilters = {},
  now = new Date(),
  sourceEvents?: readonly Event[],
  availablePlaces: readonly Place[] = places,
): readonly Event[] {
  let results = sourceEvents
    ? sourceEvents
        .filter((event) => event.status === 'aprovado' && new Date(event.fim) >= now)
        .sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0))
    : listEvents(now)

  if (filters.categorias && filters.categorias.length > 0) {
    const categorias = filters.categorias
    results = results.filter((event) => categorias.includes(event.categoriaId))
  }

  if (filters.bairro) {
    results = results.filter(
      (event) => getEventLocationInfo(event, availablePlaces).bairro === filters.bairro,
    )
  }

  const local = normalizeText(filters.local ?? '')
  if (local) {
    results = results.filter((event) => {
      const { nome, bairro } = getEventLocationInfo(event, availablePlaces)
      return [nome, bairro ?? ''].some((text) => normalizeText(text).includes(local))
    })
  }

  if (filters.date) {
    const { start, end } = getDateRange(filters.date, now)
    results = results.filter(
      (event) => dayKey(event.inicio) <= end && start <= dayKey(event.fim),
    )
  }

  return results
}

export function listEventsByCategory(
  categoriaId: string,
  dateOrFilters?: string | EventCategoryFilters,
  now = new Date(),
): readonly Event[] {
  const filters: EventCategoryFilters =
    typeof dateOrFilters === 'string'
      ? { date: dateOrFilters }
      : (dateOrFilters ?? {})

  return filterEvents({ ...filters, categorias: [categoriaId] }, now)
}
