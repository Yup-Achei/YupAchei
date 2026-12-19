import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { setAdminSessionKey } from '@/features/admin/adminAuth'
import * as adminCatalogService from '@/services/adminCatalogService'
import type { PlaceDto } from '@/types/api'

vi.mock('@/features/admin/components/AdminCoordinatePicker', () => ({
  AdminCoordinatePicker: ({
    value,
    onChange,
  }: {
    value: { lat: number; lng: number }
    onChange: (coords: { lat: number; lng: number }) => void
  }) => (
    <div data-testid="mock-coordinate-picker">
      <span>
        {value.lat},{value.lng}
      </span>
      <button type="button" onClick={() => onChange({ lat: -8.75, lng: -63.89 })}>
        Mover pino
      </button>
    </div>
  ),
}))

function buildPlace(index: number): PlaceDto {
  return {
    id: `11111111-1111-1111-1111-1111111110${String(index).padStart(2, '0')}`,
    slug: `local-${index}`,
    name: `Local ${index}`,
    categoryId: 'cafeterias',
    kind: 'comercial',
    description: `Descrição do local ${index}`,
    address: {
      street: 'Av. Sete de Setembro',
      number: `${index}`,
      neighborhood: 'Centro',
      city: 'Porto Velho',
      state: 'RO',
      zipCode: '76801-000',
    },
    coordinates: { lat: -8.76, lng: -63.9 },
    priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
    isOpen24Hours: false,
    isOpenNow: true,
    openingHours: [],
    notes: null,
    tags: [],
    contact: { instagram: null, whatsApp: null, phone: null, email: null, website: null },
    images: { main: 'https://example.com/place.jpg', gallery: [] },
    rating: { average: 4.5, total: 10 },
    partnerReviews: [],
    recommendedBy: 'Equipe Yup Achei',
    isSponsored: false,
    status: 'aprovado',
    verification: { address: true, schedule: true, coordinates: true, sources: [], notes: null },
    updatedAt: '2026-12-19T12:00:00-04:00',
  }
}

function renderAdminPath(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('AdminPlacesPage e AdminPlaceFormPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    setAdminSessionKey('yup-admin-dev')
  })

  it('lista locais com paginação e pede confirmação antes de mover para revisão', async () => {
    const initial = Array.from({ length: 10 }, (_, idx) => buildPlace(idx + 1))
    vi.spyOn(adminCatalogService, 'fetchAdminPlaces').mockResolvedValue(initial)
    vi.spyOn(adminCatalogService, 'updateAdminPlaceStatus').mockResolvedValue({
      ...initial[0],
      status: 'em_revisao',
    })

    renderAdminPath('/admin/locais')

    expect(await screen.findByText('Local 1')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Paginação' })).toBeInTheDocument()

    const reviewButtons = screen.getAllByRole('button', { name: 'Mover p/ revisão' })
    fireEvent.click(reviewButtons[0])

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    const confirmButton = dialog.querySelector('button:last-child') as HTMLButtonElement
    fireEvent.click(confirmButton)

    expect((await screen.findAllByText('Em revisão')).length).toBeGreaterThan(0)
  })

  it('cria novo local via API e aplica exclusividade entre pet-friendly e sem-pets', async () => {
    const createdPlace: PlaceDto = {
      ...buildPlace(99),
      name: 'Café Teste Admin',
      slug: 'cafe-teste-admin',
      tags: ['sem-pets'],
      status: 'em_revisao',
    }
    const createSpy = vi
      .spyOn(adminCatalogService, 'createAdminPlace')
      .mockResolvedValue(createdPlace)
    vi.spyOn(adminCatalogService, 'fetchAdminPlaces').mockResolvedValue([createdPlace])

    renderAdminPath('/admin/locais/novo')

    expect(await screen.findByRole('heading', { name: 'Cadastrar novo local' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: '4. Tags e Fotos' }))

    const petFriendly = screen.getByRole('button', { name: 'Pet friendly' })
    const noPets = screen.getByRole('button', { name: 'Não aceita pets' })

    fireEvent.click(petFriendly)
    expect(petFriendly).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(noPets)
    expect(noPets).toHaveAttribute('aria-pressed', 'true')
    expect(petFriendly).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(screen.getByRole('tab', { name: '1. Básico' }))

    fireEvent.change(screen.getByLabelText('Nome *'), { target: { value: 'Café Teste Admin' } })
    fireEvent.change(screen.getByLabelText('Descrição *'), {
      target: { value: 'Ambiente agradável no centro.' },
    })

    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar local' })[0])

    expect(await screen.findByText('Café Teste Admin')).toBeInTheDocument()
    expect(createSpy).toHaveBeenCalledWith(
      'yup-admin-dev',
      expect.objectContaining({
        name: 'Café Teste Admin',
        tags: ['sem-pets'],
      }),
    )
  })
})
