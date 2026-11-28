import { describe, expect, it } from 'vitest'

import { mapPlaceDtoToPlace } from './placeMapper'
import type { PlaceDto } from '@/types/api'

describe('placeMapper', () => {
  it('mapeia PlaceDto para Place preservando tipos e convertendo campos', () => {
    const dto: PlaceDto = {
      id: 'loc-001',
      slug: 'estrada-de-ferro',
      name: 'Estrada de Ferro',
      categoryId: 'passeios',
      kind: 'publico',
      description: 'Ponto turístico histórico',
      address: {
        street: 'Av. Farquar',
        number: 's/n',
        neighborhood: 'Centro',
        city: 'Porto Velho',
        state: 'RO',
        zipCode: null,
      },
      coordinates: { lat: -8.761, lng: -63.903 },
      priceRange: {
        isFree: true,
        minAmount: 0,
        maxAmount: 0,
        currency: 'BRL',
      },
      isOpen24Hours: false,
      isOpenNow: true,
      openingHours: [
        { day: 'seg', open: '08:00', close: '18:00' },
        { day: 'dia_invalido', open: '08:00', close: '18:00' },
      ],
      notes: 'Entrada franca',
      tags: ['historico', 'familia'],
      contact: {
        instagram: '@efmm',
        whatsApp: '69999999999',
        phone: null,
        email: null,
        website: null,
      },
      images: {
        main: 'https://img.com/main.jpg',
        gallery: ['https://img.com/1.jpg'],
      },
      rating: { average: 4.8, total: 120 },
      partnerReviews: [],
      recommendedBy: 'Equipe Yup Achei',
      isSponsored: false,
      status: 'aprovado',
      verification: {
        address: true,
        schedule: true,
        coordinates: true,
        sources: ['Site oficial'],
        notes: null,
      },
      updatedAt: '2026-11-28T00:00:00Z',
    }

    const place = mapPlaceDtoToPlace(dto)

    expect(place.id).toBe('loc-001')
    expect(place.nome).toBe('Estrada de Ferro')
    expect(place.endereco.logradouro).toBe('Av. Farquar')
    expect(place.faixaPreco).toBe(0)
    expect(place.contato.whatsapp).toBe('69999999999')
    expect(place.avaliacao.media).toBe(4.8)
    expect(place.horarios).toHaveLength(1)
    expect(place.horarios[0].dia).toBe('seg')
  })

  it('calcula faixaPreco de acordo com maxAmount quando não é gratuito', () => {
    const baseDto: PlaceDto = {
      id: 'loc-test',
      slug: 'test',
      name: 'Test',
      categoryId: 'bares',
      kind: 'comercial',
      description: 'Desc',
      address: { street: null, number: '1', neighborhood: null, city: 'PVH', state: 'RO', zipCode: null },
      coordinates: { lat: 0, lng: 0 },
      priceRange: { isFree: false, minAmount: 10, maxAmount: 25, currency: 'BRL' },
      isOpen24Hours: false,
      isOpenNow: false,
      openingHours: [],
      tags: [],
      contact: { instagram: null, whatsApp: null, phone: null, email: null, website: null },
      images: { main: '', gallery: [] },
      rating: { average: 0, total: 0 },
      partnerReviews: [],
      recommendedBy: '',
      isSponsored: false,
      status: 'aprovado',
      verification: { address: false, schedule: false, coordinates: false, sources: [] },
      updatedAt: '',
    }

    expect(mapPlaceDtoToPlace({ ...baseDto, priceRange: { ...baseDto.priceRange, maxAmount: 25 } }).faixaPreco).toBe(1)
    expect(mapPlaceDtoToPlace({ ...baseDto, priceRange: { ...baseDto.priceRange, maxAmount: 60 } }).faixaPreco).toBe(2)
    expect(mapPlaceDtoToPlace({ ...baseDto, priceRange: { ...baseDto.priceRange, maxAmount: 120 } }).faixaPreco).toBe(3)
  })
})
