import { listCategories } from '@/features/categories/categories'
import {
  crossesMidnight,
  getPlaceOpenStatus,
  parseTimeToMinutes,
} from '@/features/places/openingStatus'
import type { Place } from '@/features/places/places'
import { normalizeText } from '@/lib/normalizeText'

/** Níveis de `faixaPreco`, na ordem: o índice é o valor gravado no local (KAN-15). */
export const priceLabels = ['Gratuito', '$', '$$', '$$$'] as const

export const periods = [
  { id: 'manha', label: 'Manhã', start: 6 * 60, end: 12 * 60 },
  { id: 'tarde', label: 'Tarde', start: 12 * 60, end: 18 * 60 },
  { id: 'noite', label: 'Noite', start: 18 * 60, end: 24 * 60 },
] as const

export type Period = (typeof periods)[number]['id']

export interface PlaceSearchFilters {
  /** Texto livre comparado ao nome e ao bairro, sem diferenciar acentos. */
  q: string
  /** Categorias aceitas; vazio aceita todas. */
  categorias: readonly string[]
  /** Vazio aceita todos os bairros. */
  bairro: string
  preco: number | null
  periodo: Period | null
  abertoAgora: boolean
  estacionamento: boolean
}

export const emptySearchFilters: PlaceSearchFilters = {
  q: '',
  categorias: [],
  bairro: '',
  preco: null,
  periodo: null,
  abertoAgora: false,
  estacionamento: false,
}

/** O local funciona em algum momento do período, em qualquer dia da semana. */
function opensDuring(place: Place, periodId: Period): boolean {
  if (place.aberto24h) {
    return true
  }

  const period = periods.find(({ id }) => id === periodId)!

  return place.horarios.some((schedule) => {
    const start = parseTimeToMinutes(schedule.abre)
    // Quem vira a noite é contado até o fim do dia seguinte, em minutos corridos.
    const end = parseTimeToMinutes(schedule.fecha) + (crossesMidnight(schedule) ? 24 * 60 : 0)

    // A segunda comparação pega o horário que entra no período do dia seguinte.
    return [0, 24 * 60].some((day) => start < period.end + day && end > period.start + day)
  })
}

export function searchPlaces(
  places: readonly Place[],
  filters: PlaceSearchFilters,
  now = new Date(),
): readonly Place[] {
  const query = normalizeText(filters.q)

  return places.filter(
    (place) =>
      (!query ||
        [place.nome, place.endereco.bairro ?? ''].some((text) =>
          normalizeText(text).includes(query),
        )) &&
      (filters.categorias.length === 0 || filters.categorias.includes(place.categoriaId)) &&
      (!filters.bairro || place.endereco.bairro === filters.bairro) &&
      (filters.preco === null || place.faixaPreco === filters.preco) &&
      (!filters.periodo || opensDuring(place, filters.periodo)) &&
      (!filters.abertoAgora || getPlaceOpenStatus(place, now).isOpen) &&
      (!filters.estacionamento || place.tags.includes('estacionamento')),
  )
}

/** Lê os filtros da URL, descartando valores que não existem. */
export function parseSearchParams(params: URLSearchParams): PlaceSearchFilters {
  const categoryIds = listCategories('local').map(({ id }) => id)
  const price = params.get('preco')

  return {
    q: params.get('q') ?? '',
    categorias: params.getAll('categoria').filter((id) => categoryIds.includes(id)),
    bairro: params.get('bairro') ?? '',
    preco: priceLabels.some((_, level) => String(level) === price) ? Number(price) : null,
    periodo: periods.find(({ id }) => id === params.get('periodo'))?.id ?? null,
    abertoAgora: params.get('abertos') === '1',
    estacionamento: params.get('estacionamento') === '1',
  }
}

export function toSearchParams(filters: PlaceSearchFilters): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.q) params.set('q', filters.q)
  for (const categoria of filters.categorias) params.append('categoria', categoria)
  if (filters.bairro) params.set('bairro', filters.bairro)
  if (filters.preco !== null) params.set('preco', String(filters.preco))
  if (filters.periodo) params.set('periodo', filters.periodo)
  if (filters.abertoAgora) params.set('abertos', '1')
  if (filters.estacionamento) params.set('estacionamento', '1')

  return params
}
