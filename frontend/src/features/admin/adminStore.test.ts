import { beforeEach, describe, expect, it, vi } from 'vitest'

import { lockAdmin, setAdminSessionKey } from '@/features/admin/adminAuth'
import {
  saveAdminEvent,
  saveAdminPlace,
  slugify,
  toggleAdminEventStatus,
  toggleAdminPlaceStatus,
} from '@/features/admin/adminStore'
import * as adminCatalogService from '@/services/adminCatalogService'
import type { EventDto, PlaceDto } from '@/types/api'

const samplePlace: PlaceDto = {
  id: '11111111-1111-1111-1111-111111111001',
  slug: 'bistro-beira-rio',
  name: 'Bistrô Beira Rio',
  categoryId: 'restaurantes',
  kind: 'comercial',
  description: 'Culinária regional.',
  address: {
    street: 'Av. Farquar',
    number: '10',
    neighborhood: 'Panair',
    city: 'Porto Velho',
    state: 'RO',
    zipCode: '76801-000',
  },
  coordinates: { lat: -8.757, lng: -63.911 },
  priceRange: { isFree: false, minAmount: 40, maxAmount: 90, currency: 'BRL' },
  isOpen24Hours: false,
  isOpenNow: true,
  openingHours: [],
  notes: null,
  tags: ['vista-rio'],
  contact: { instagram: null, whatsApp: null, phone: null, email: null, website: null },
  images: { main: 'https://example.com/bistro.jpg', gallery: [] },
  rating: { average: 4.8, total: 20 },
  partnerReviews: [],
  recommendedBy: 'Equipe Yup Achei',
  isSponsored: false,
  status: 'em_revisao',
  verification: { address: true, schedule: true, coordinates: true, sources: [], notes: null },
  updatedAt: '2026-12-19T12:00:00-04:00',
}

const sampleEvent: EventDto = {
  id: '22222222-2222-2222-2222-222222222001',
  slug: 'festival-porto-som',
  isSimulated: false,
  title: 'Festival Porto Som',
  categoryId: 'musica',
  description: 'Shows regionais.',
  startDate: '2027-02-10T18:00:00-04:00',
  endDate: '2027-02-10T23:00:00-04:00',
  placeId: null,
  freeLocation: {
    name: 'Praça Central',
    addressText: 'Centro',
    neighborhood: 'Centro',
    coordinates: { lat: -8.76, lng: -63.9 },
  },
  priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
  ticketUrl: null,
  image: 'https://example.com/festival.jpg',
  organizer: { name: 'Produtora Local', publicContact: null, isVerified: true },
  tags: ['gratuito'],
  isFeatured: false,
  isSponsored: false,
  status: 'em_revisao',
}

describe('adminStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    lockAdmin()
    setAdminSessionKey('yup-admin-dev')
  })

  it('gera slugs normalizados sem acentos', () => {
    expect(slugify('Café das Três Caixas d’Água')).toBe('cafe-das-tres-caixas-d-agua')
  })

  it('envia POST para novo local, PUT para edição e PATCH ao alternar status', async () => {
    const createSpy = vi
      .spyOn(adminCatalogService, 'createAdminPlace')
      .mockResolvedValueOnce(samplePlace)
    const updateSpy = vi
      .spyOn(adminCatalogService, 'updateAdminPlace')
      .mockResolvedValueOnce({ ...samplePlace, name: 'Bistrô Editado' })
    const statusSpy = vi
      .spyOn(adminCatalogService, 'updateAdminPlaceStatus')
      .mockResolvedValueOnce({ ...samplePlace, status: 'aprovado' })

    const created = await saveAdminPlace({ ...samplePlace, id: '', slug: '' })
    expect(createSpy).toHaveBeenCalledWith(
      'yup-admin-dev',
      expect.objectContaining({ slug: 'bistro-beira-rio' }),
    )
    expect(created.id).toBe(samplePlace.id)

    const updated = await saveAdminPlace({ ...samplePlace, name: 'Bistrô Editado' })
    expect(updateSpy).toHaveBeenCalledWith(
      'yup-admin-dev',
      samplePlace.id,
      expect.objectContaining({ name: 'Bistrô Editado' }),
    )
    expect(updated.name).toBe('Bistrô Editado')

    const approved = await toggleAdminPlaceStatus(samplePlace)
    expect(statusSpy).toHaveBeenCalledWith('yup-admin-dev', samplePlace.id, 'aprovado')
    expect(approved.status).toBe('aprovado')
  })

  it('envia POST para novo evento e PATCH ao alternar status', async () => {
    const createSpy = vi
      .spyOn(adminCatalogService, 'createAdminEvent')
      .mockResolvedValueOnce(sampleEvent)
    const statusSpy = vi
      .spyOn(adminCatalogService, 'updateAdminEventStatus')
      .mockResolvedValueOnce({ ...sampleEvent, status: 'aprovado' })

    await saveAdminEvent({ ...sampleEvent, id: '', slug: '' })
    expect(createSpy).toHaveBeenCalledWith(
      'yup-admin-dev',
      expect.objectContaining({ slug: 'festival-porto-som' }),
    )

    const approved = await toggleAdminEventStatus(sampleEvent)
    expect(statusSpy).toHaveBeenCalledWith('yup-admin-dev', sampleEvent.id, 'aprovado')
    expect(approved.status).toBe('aprovado')
  })
})
