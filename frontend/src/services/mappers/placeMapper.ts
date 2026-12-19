import type {
  Address,
  Contact,
  Coordinates,
  OpeningHours,
  Place,
  PlaceImages,
  Rating,
  Verification,
  Weekday,
} from '@/features/places/places'
import { resolveApiAssetUrl } from '@/services/apiClient'
import type { PlaceDto } from '@/types/api'

const VALID_WEEKDAYS = new Set<Weekday>(['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'])

function mapPriceRangeToNumber(isFree: boolean, maxAmount: number): number {
  if (isFree || maxAmount <= 0) return 0
  if (maxAmount <= 30) return 1
  if (maxAmount <= 80) return 2
  return 3
}

export function mapPlaceDtoToPlace(dto: PlaceDto): Place {
  const endereco: Address = {
    logradouro: dto.address.street,
    numero: dto.address.number,
    bairro: dto.address.neighborhood,
    cidade: dto.address.city,
    uf: dto.address.state,
    cep: dto.address.zipCode,
  }

  const coordenadas: Coordinates = {
    lat: dto.coordinates.lat,
    lng: dto.coordinates.lng,
  }

  const horarios: OpeningHours[] = dto.openingHours
    .filter((h): h is { day: Weekday; open: string; close: string } =>
      VALID_WEEKDAYS.has(h.day.toLowerCase() as Weekday),
    )
    .map((h) => ({
      dia: h.day.toLowerCase() as Weekday,
      abre: h.open,
      fecha: h.close,
    }))

  const contato: Contact = {
    instagram: dto.contact.instagram,
    whatsapp: dto.contact.whatsApp,
    telefone: dto.contact.phone,
    email: dto.contact.email,
    site: dto.contact.website,
  }

  const imagens: PlaceImages = {
    principal: resolveApiAssetUrl(dto.images.main),
    galeria: dto.images.gallery.map(resolveApiAssetUrl),
  }

  const avaliacao: Rating = {
    media: dto.rating.average,
    total: dto.rating.total,
  }

  const verificacao: Verification = {
    endereco: dto.verification.address,
    horario: dto.verification.schedule,
    coordenadas: dto.verification.coordinates,
    fontes: dto.verification.sources,
    observacao: dto.verification.notes ?? undefined,
  }

  return {
    id: dto.id,
    slug: dto.slug,
    nome: dto.name,
    categoriaId: dto.categoryId,
    tipo: dto.kind,
    descricao: dto.description,
    endereco,
    coordenadas,
    faixaPreco: mapPriceRangeToNumber(dto.priceRange.isFree, dto.priceRange.maxAmount),
    aberto24h: dto.isOpen24Hours,
    horarios,
    observacoes: dto.notes ?? undefined,
    tags: dto.tags,
    contato,
    imagens,
    avaliacao,
    indicadoPor: dto.recommendedBy,
    patrocinado: dto.isSponsored,
    status: dto.status,
    verificacao,
    atualizadoEm: dto.updatedAt,
  }
}
