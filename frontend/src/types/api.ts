/**
 * Contratos da API .NET 10 (YupAchei.API / YupAchei.Application.DTOs)
 * Conforme ADR 0002, o backend serializa propriedades em camelCase no padrão inglês.
 */

export interface CategoryDto {
  id: string
  name: string
  types: string[]
  icon: string
  color: string
  order: number
}

export interface TagDto {
  id: string
  name: string
  icon: string
}

export interface AddressDto {
  street: string | null
  number: string
  neighborhood: string | null
  city: string
  state: string
  zipCode: string | null
}

export interface CoordinatesDto {
  lat: number
  lng: number
}

export interface OpeningHoursDto {
  day: string
  open: string
  close: string
}

export interface ContactDto {
  instagram: string | null
  whatsApp: string | null
  phone: string | null
  email: string | null
  website: string | null
}

export interface PlaceImagesDto {
  main: string
  gallery: string[]
}

export interface RatingSummaryDto {
  average: number
  total: number
}

export interface VerificationDto {
  address: boolean
  schedule: boolean
  coordinates: boolean
  sources: string[]
  notes?: string | null
}

export interface PartnerReviewDto {
  id: string
  partnerId: string
  partnerName: string | null
  avatarUrl: string | null
  socialNetwork: string | null
  socialProfileUrl: string | null
  badgeOrScore: string
  shortComment: string
  isFeatured: boolean
}

export interface PriceRangeDto {
  isFree: boolean
  minAmount: number
  maxAmount: number
  currency: string
}

export interface PlaceDto {
  id: string
  slug: string
  name: string
  categoryId: string
  kind: 'publico' | 'comercial'
  description: string
  address: AddressDto
  coordinates: CoordinatesDto
  priceRange: PriceRangeDto
  isOpen24Hours: boolean
  isOpenNow: boolean
  openingHours: OpeningHoursDto[]
  notes?: string | null
  tags: string[]
  contact: ContactDto
  images: PlaceImagesDto
  rating: RatingSummaryDto
  partnerReviews: PartnerReviewDto[]
  recommendedBy: string
  isSponsored: boolean
  status: 'aprovado' | 'em_revisao'
  verification: VerificationDto
  updatedAt: string
}

export interface FreeLocationDto {
  name: string
  addressText: string | null
  neighborhood: string | null
  coordinates: CoordinatesDto
}

export interface OrganizerDto {
  name: string
  publicContact: string | null
  isVerified: boolean
}

export interface EventDto {
  id: string
  slug: string
  isSimulated: boolean
  title: string
  categoryId: string
  description: string
  startDate: string
  endDate: string
  placeId: string | null
  freeLocation: FreeLocationDto | null
  priceRange: PriceRangeDto
  ticketUrl: string | null
  image: string
  organizer: OrganizerDto | null
  tags: string[]
  isFeatured: boolean
  isSponsored: boolean
  status: string
}

/** RFC 7807 Problem Details retornado pelo ASP.NET Core em erros */
export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  errors?: Record<string, string[]>
}

export interface UpsertPlaceRequestDto {
  name: string
  slug: string | null
  categoryId: string
  kind: 'publico' | 'comercial'
  description: string
  address: AddressDto
  coordinates: CoordinatesDto
  priceRange: PriceRangeDto
  isOpen24Hours: boolean
  openingHours: OpeningHoursDto[]
  notes: string | null
  tags: string[]
  contact: ContactDto
  images: PlaceImagesDto
  recommendedBy: string | null
  isSponsored: boolean
  status: 'aprovado' | 'em_revisao' | null
  verification: VerificationDto | null
}

export interface UpsertEventRequestDto {
  title: string
  slug: string | null
  categoryId: string
  description: string
  startDate: string
  endDate: string
  placeId: string | null
  freeLocation: FreeLocationDto | null
  priceRange: PriceRangeDto
  ticketUrl: string | null
  image: string | null
  organizer: OrganizerDto | null
  tags: string[]
  isFeatured: boolean
  isSponsored: boolean
  status: string | null
}

export interface MediaUploadResponseDto {
  url: string
}
