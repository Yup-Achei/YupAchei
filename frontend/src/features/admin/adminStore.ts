import eventosJson from '@/mocks/eventos.json'
import locaisJson from '@/mocks/locais.json'
import type { EventDto, PlaceDto, PriceRangeDto } from '@/types/api'

const PLACES_STORAGE_KEY = 'yupachei_admin_places_v1'
const EVENTS_STORAGE_KEY = 'yupachei_admin_events_v1'

interface RawMockPlace {
  id: string
  slug: string
  nome: string
  categoriaId: string
  tipo: 'publico' | 'comercial'
  descricao: string
  endereco: {
    logradouro: string | null
    numero: string
    bairro: string | null
    cidade: string
    uf: string
    cep: string | null
  }
  coordenadas: { lat: number; lng: number }
  faixaPreco: number
  aberto24h: boolean
  horarios: { dia: string; abre: string; fecha: string }[]
  observacoes?: string
  tags: string[]
  contato: {
    instagram: string | null
    whatsapp: string | null
    telefone: string | null
    email: string | null
    site: string | null
  }
  imagens: { principal: string; galeria: string[] }
  avaliacao: { media: number; total: number }
  indicadoPor: string
  patrocinado: boolean
  status: 'aprovado' | 'em_revisao'
  verificacao: {
    endereco: boolean
    horario: boolean
    coordenadas: boolean
    fontes: string[]
    observacao?: string
  }
  atualizadoEm: string
}

interface RawMockEvent {
  id: string
  slug: string
  simulado?: boolean
  titulo: string
  categoriaId: string
  descricao: string
  inicio: string
  fim: string
  localId: string | null
  localLivre: {
    nome: string
    enderecoTexto: string | null
    bairro: string | null
    coordenadas: { lat: number; lng: number }
  } | null
  preco: {
    gratuito: boolean
    valorMinimo: number | null
    moeda: string
  }
  linkIngresso: string | null
  imagem: string
  organizador: {
    nome: string
    tipoDocumento?: string
    documento?: string
  } | null
  tags: string[]
  destaque: boolean
  patrocinado: boolean
  status: string
}

function mapPriceTierToDto(tier: number): PriceRangeDto {
  if (tier <= 0) {
    return { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' }
  }
  if (tier === 1) {
    return { isFree: false, minAmount: 1, maxAmount: 30, currency: 'BRL' }
  }
  if (tier === 2) {
    return { isFree: false, minAmount: 31, maxAmount: 80, currency: 'BRL' }
  }
  return { isFree: false, minAmount: 81, maxAmount: 200, currency: 'BRL' }
}

function mapRawPlaceToDto(raw: RawMockPlace): PlaceDto {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.nome,
    categoryId: raw.categoriaId,
    kind: raw.tipo,
    description: raw.descricao,
    address: {
      street: raw.endereco.logradouro,
      number: raw.endereco.numero,
      neighborhood: raw.endereco.bairro,
      city: raw.endereco.cidade,
      state: raw.endereco.uf,
      zipCode: raw.endereco.cep,
    },
    coordinates: { lat: raw.coordenadas.lat, lng: raw.coordenadas.lng },
    priceRange: mapPriceTierToDto(raw.faixaPreco),
    isOpen24Hours: raw.aberto24h,
    isOpenNow: false,
    openingHours: raw.horarios.map((h) => ({ day: h.dia, open: h.abre, close: h.fecha })),
    notes: raw.observacoes ?? null,
    tags: [...raw.tags],
    contact: {
      instagram: raw.contato.instagram,
      whatsApp: raw.contato.whatsapp,
      phone: raw.contato.telefone,
      email: raw.contato.email,
      website: raw.contato.site,
    },
    images: {
      main: raw.imagens.principal,
      gallery: [...raw.imagens.galeria],
    },
    rating: { average: raw.avaliacao.media, total: raw.avaliacao.total },
    partnerReviews: [],
    recommendedBy: raw.indicadoPor,
    isSponsored: raw.patrocinado,
    status: raw.status,
    verification: {
      address: raw.verificacao.endereco,
      schedule: raw.verificacao.horario,
      coordinates: raw.verificacao.coordenadas,
      sources: [...raw.verificacao.fontes],
      notes: raw.verificacao.observacao ?? null,
    },
    updatedAt: raw.atualizadoEm,
  }
}

function mapRawEventToDto(raw: RawMockEvent): EventDto {
  const minAmount = raw.preco.valorMinimo ?? 0
  return {
    id: raw.id,
    slug: raw.slug,
    isSimulated: Boolean(raw.simulado),
    title: raw.titulo,
    categoryId: raw.categoriaId,
    description: raw.descricao,
    startDate: raw.inicio,
    endDate: raw.fim,
    placeId: raw.localId,
    freeLocation: raw.localLivre
      ? {
          name: raw.localLivre.nome,
          addressText: raw.localLivre.enderecoTexto,
          neighborhood: raw.localLivre.bairro,
          coordinates: raw.localLivre.coordenadas,
        }
      : null,
    priceRange: {
      isFree: raw.preco.gratuito,
      minAmount,
      maxAmount: minAmount,
      currency: raw.preco.moeda || 'BRL',
    },
    ticketUrl: raw.linkIngresso,
    image: raw.imagem,
    organizer: raw.organizador
      ? {
          name: raw.organizador.nome,
          publicContact: null,
          isVerified: true,
        }
      : null,
    tags: [...raw.tags],
    isFeatured: raw.destaque,
    isSponsored: raw.patrocinado,
    status: raw.status,
  }
}

function readStoredList<T>(key: string, fallback: () => T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      return JSON.parse(raw) as T[]
    }
  } catch {
    // Ignora falha de leitura e usa seed inicial
  }
  const initial = fallback()
  writeStoredList(key, initial)
  return initial
}

function writeStoredList<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // Ignora falha de escrita em ambiente sem storage
  }
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function listAdminPlaces(): PlaceDto[] {
  return readStoredList(PLACES_STORAGE_KEY, () =>
    (locaisJson as RawMockPlace[]).map(mapRawPlaceToDto),
  )
}

export function getAdminPlaceById(id: string): PlaceDto | null {
  return listAdminPlaces().find((place) => place.id === id) ?? null
}

export function saveAdminPlace(place: PlaceDto): PlaceDto {
  const current = listAdminPlaces()
  const now = new Date().toISOString()
  const normalized: PlaceDto = {
    ...place,
    id: place.id || `loc-${Date.now()}`,
    slug: place.slug || slugify(place.name),
    updatedAt: now,
  }
  const index = current.findIndex((item) => item.id === normalized.id)
  const next =
    index >= 0
      ? current.map((item, i) => (i === index ? normalized : item))
      : [normalized, ...current]

  writeStoredList(PLACES_STORAGE_KEY, next)
  return normalized
}

export function toggleAdminPlaceStatus(id: string): PlaceDto | null {
  const target = getAdminPlaceById(id)
  if (!target) return null
  const nextStatus = target.status === 'aprovado' ? 'em_revisao' : 'aprovado'
  return saveAdminPlace({ ...target, status: nextStatus })
}

export function listAdminEvents(): EventDto[] {
  return readStoredList(EVENTS_STORAGE_KEY, () =>
    (eventosJson as RawMockEvent[]).map(mapRawEventToDto),
  )
}

export function getAdminEventById(id: string): EventDto | null {
  return listAdminEvents().find((event) => event.id === id) ?? null
}

export function saveAdminEvent(event: EventDto): EventDto {
  const current = listAdminEvents()
  const normalized: EventDto = {
    ...event,
    id: event.id || `evt-${Date.now()}`,
    slug: event.slug || slugify(event.title),
  }
  const index = current.findIndex((item) => item.id === normalized.id)
  const next =
    index >= 0
      ? current.map((item, i) => (i === index ? normalized : item))
      : [normalized, ...current]

  writeStoredList(EVENTS_STORAGE_KEY, next)
  return normalized
}

export function toggleAdminEventStatus(id: string): EventDto | null {
  const target = getAdminEventById(id)
  if (!target) return null
  const nextStatus = target.status === 'aprovado' ? 'em_revisao' : 'aprovado'
  return saveAdminEvent({ ...target, status: nextStatus })
}

export function resetAdminStore(): void {
  try {
    localStorage.removeItem(PLACES_STORAGE_KEY)
    localStorage.removeItem(EVENTS_STORAGE_KEY)
  } catch {
    // Ignora falha de storage
  }
}
