import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchPlaces, fetchPlaceByIdOrSlug } from './placesService'
import * as apiClient from './apiClient'
import type { PlaceDto } from '@/types/api'

const mockDto: PlaceDto = {
  id: 'loc-001',
  slug: 'complexo-da-estrada-de-ferro-madeira-mamore',
  name: 'Complexo da Estrada de Ferro Madeira-Mamoré',
  categoryId: 'passeios',
  kind: 'publico',
  description: 'Desc',
  address: { street: 'Av. Farquar', number: '5', neighborhood: 'Centro', city: 'Porto Velho', state: 'RO', zipCode: null },
  coordinates: { lat: -8.7665, lng: -63.909 },
  priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
  isOpen24Hours: false,
  isOpenNow: true,
  openingHours: [],
  tags: ['gratuito'],
  contact: { instagram: null, whatsApp: null, phone: null, email: null, website: null },
  images: { main: 'https://img.com/pvh.jpg', gallery: [] },
  rating: { average: 4.7, total: 312 },
  partnerReviews: [],
  recommendedBy: 'Equipe Yup Achei',
  isSponsored: false,
  status: 'aprovado',
  verification: { address: true, schedule: true, coordinates: true, sources: [] },
  updatedAt: '2026-11-28T00:00:00Z',
}

describe('placesService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('retorna locais mapeados da API com sucesso', async () => {
    vi.spyOn(apiClient, 'apiGet').mockResolvedValueOnce([mockDto])

    const places = await fetchPlaces()

    expect(places).toHaveLength(1)
    expect(places[0].nome).toBe('Complexo da Estrada de Ferro Madeira-Mamoré')
    expect(places[0].id).toBe('loc-001')
  })

  it('faz fallback para os mocks se a API falhar', async () => {
    vi.spyOn(apiClient, 'apiGet').mockRejectedValueOnce(new Error('Network error'))

    const places = await fetchPlaces()

    expect(places.length).toBeGreaterThan(0)
    expect(places.some((p) => p.id === 'loc-001')).toBe(true)
  })

  it('busca local por id ou slug pela API', async () => {
    vi.spyOn(apiClient, 'apiGet').mockResolvedValueOnce(mockDto)

    const place = await fetchPlaceByIdOrSlug('loc-001')

    expect(place?.nome).toBe('Complexo da Estrada de Ferro Madeira-Mamoré')
  })

  it('retorna null se o endpoint responder 404', async () => {
    vi.spyOn(apiClient, 'apiGet').mockRejectedValueOnce(new apiClient.ApiClientError('Not found', 404))

    const place = await fetchPlaceByIdOrSlug('inexistente')

    expect(place).toBeNull()
  })
})
