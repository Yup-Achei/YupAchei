import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { setAdminSessionKey } from '@/features/admin/adminAuth'
import * as adminCatalogService from '@/services/adminCatalogService'
import type { EventDto } from '@/types/api'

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

const sampleEvent: EventDto = {
  id: '22222222-2222-2222-2222-222222222001',
  slug: 'feira-cultural-pvh',
  isSimulated: false,
  title: 'Feira Cultural PVH',
  categoryId: 'cultura',
  description: 'Evento cultural no centro.',
  startDate: '2027-02-10T18:00:00-04:00',
  endDate: '2027-02-10T22:00:00-04:00',
  placeId: null,
  freeLocation: {
    name: 'Praça Central',
    addressText: null,
    neighborhood: 'Centro',
    coordinates: { lat: -8.76, lng: -63.9 },
  },
  priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
  ticketUrl: null,
  image: 'https://example.com/event.jpg',
  organizer: { name: 'Produtora', publicContact: null, isVerified: true },
  tags: ['gratuito'],
  isFeatured: false,
  isSponsored: false,
  status: 'aprovado',
}

function renderAdminPath(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('AdminEventsPage e AdminEventFormPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    setAdminSessionKey('yup-admin-dev')
  })

  it('lista eventos e solicita confirmação ao mover evento publicado para revisão', async () => {
    vi.spyOn(adminCatalogService, 'fetchAdminEvents').mockResolvedValue([sampleEvent])
    vi.spyOn(adminCatalogService, 'updateAdminEventStatus').mockResolvedValue({
      ...sampleEvent,
      status: 'em_revisao',
    })

    renderAdminPath('/admin/eventos')

    expect(await screen.findByText('Feira Cultural PVH')).toBeInTheDocument()

    const reviewButtons = screen.getAllByRole('button', { name: 'Mover p/ revisão' })
    fireEvent.click(reviewButtons[0])

    const dialog = screen.getByRole('dialog')
    const confirmButton = dialog.querySelector('button:last-child') as HTMLButtonElement
    fireEvent.click(confirmButton)

    expect((await screen.findAllByText('Em revisão')).length).toBeGreaterThan(0)
  })

  it('cria evento com endereço avulso pelas etapas do formulário via API', async () => {
    const createdEvent: EventDto = {
      ...sampleEvent,
      id: '22222222-2222-2222-2222-222222222099',
      title: 'Feira Cultural Teste',
      slug: 'feira-cultural-teste',
      status: 'em_revisao',
    }
    vi.spyOn(adminCatalogService, 'fetchAdminPlaces').mockResolvedValue([])
    const createSpy = vi
      .spyOn(adminCatalogService, 'createAdminEvent')
      .mockResolvedValue(createdEvent)
    vi.spyOn(adminCatalogService, 'fetchAdminEvents').mockResolvedValue([createdEvent])

    renderAdminPath('/admin/eventos/novo')

    expect(await screen.findByRole('heading', { name: 'Cadastrar novo evento' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Título *'), { target: { value: 'Feira Cultural Teste' } })
    fireEvent.change(screen.getByLabelText('Descrição *'), {
      target: { value: 'Evento teste no centro.' },
    })

    fireEvent.click(screen.getByRole('tab', { name: '2. Onde acontece' }))
    fireEvent.change(screen.getByLabelText('Nome do local avulso *'), {
      target: { value: 'Praça Central' },
    })

    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar evento' })[0])

    expect(await screen.findByText('Feira Cultural Teste')).toBeInTheDocument()
    expect(createSpy).toHaveBeenCalledWith(
      'yup-admin-dev',
      expect.objectContaining({
        title: 'Feira Cultural Teste',
        placeId: null,
        freeLocation: expect.objectContaining({ name: 'Praça Central' }),
      }),
    )
  })
})
