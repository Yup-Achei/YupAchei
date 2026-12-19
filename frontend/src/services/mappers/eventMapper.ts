import type { Event, EventStatus } from '@/features/events/events'
import { resolveApiAssetUrl } from '@/services/apiClient'
import type { EventDto } from '@/types/api'

function mapStatus(status: string): EventStatus {
  return status === 'aprovado' ? 'aprovado' : 'em_revisao'
}

export function mapEventDtoToEvent(dto: EventDto): Event {
  return {
    id: dto.id,
    slug: dto.slug,
    simulado: dto.isSimulated,
    titulo: dto.title,
    categoriaId: dto.categoryId,
    descricao: dto.description,
    inicio: dto.startDate,
    fim: dto.endDate,
    localId: dto.placeId,
    localLivre: dto.freeLocation
      ? {
          nome: dto.freeLocation.name,
          endereco: dto.freeLocation.addressText,
          bairro: dto.freeLocation.neighborhood,
          coordenadas: {
            lat: dto.freeLocation.coordinates.lat,
            lng: dto.freeLocation.coordinates.lng,
          },
        }
      : null,
    preco: {
      gratuito: dto.priceRange.isFree,
      valorMinimo: dto.priceRange.isFree ? null : dto.priceRange.minAmount,
      moeda: 'BRL',
    },
    linkIngresso: dto.ticketUrl,
    imagem: resolveApiAssetUrl(dto.image),
    organizador: {
      nome: dto.organizer?.name ?? 'Organizador',
      tipoDocumento: 'CNPJ',
      documento: dto.organizer?.publicContact ?? '',
    },
    tags: dto.tags,
    destaque: dto.isFeatured,
    patrocinado: dto.isSponsored,
    status: mapStatus(dto.status),
  }
}
