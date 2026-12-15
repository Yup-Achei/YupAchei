import { beforeEach, describe, expect, it } from 'vitest'

import {
  getAdminEventById,
  getAdminPlaceById,
  listAdminEvents,
  listAdminPlaces,
  resetAdminStore,
  saveAdminEvent,
  saveAdminPlace,
  slugify,
  toggleAdminEventStatus,
  toggleAdminPlaceStatus,
} from '@/features/admin/adminStore'

describe('adminStore', () => {
  beforeEach(() => {
    resetAdminStore()
  })

  it('gera slugs normalizados sem acentos', () => {
    expect(slugify('Café das Três Caixas d’Água')).toBe('cafe-das-tres-caixas-d-agua')
  })

  it('lista, cria, edita e alterna status de locais', () => {
    const initial = listAdminPlaces()
    expect(initial.length).toBeGreaterThan(0)

    const created = saveAdminPlace({
      ...initial[0],
      id: '',
      slug: '',
      name: 'Bistrô Beira Rio',
      status: 'em_revisao',
    })

    expect(created.slug).toBe('bistro-beira-rio')
    expect(getAdminPlaceById(created.id)?.status).toBe('em_revisao')

    const toggled = toggleAdminPlaceStatus(created.id)
    expect(toggled?.status).toBe('aprovado')
  })

  it('lista, cria e alterna status de eventos', () => {
    const initial = listAdminEvents()
    expect(initial.length).toBeGreaterThan(0)

    const created = saveAdminEvent({
      ...initial[0],
      id: '',
      slug: '',
      title: 'Festival Porto Som',
      status: 'em_revisao',
    })

    expect(created.slug).toBe('festival-porto-som')
    expect(getAdminEventById(created.id)?.status).toBe('em_revisao')

    const toggled = toggleAdminEventStatus(created.id)
    expect(toggled?.status).toBe('aprovado')
  })
})
