import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { getExpectedAdminKey, unlockAdmin } from '@/features/admin/adminAuth'
import { resetAdminStore } from '@/features/admin/adminStore'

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

function renderAdminPath(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('AdminEventsPage e AdminEventFormPage', () => {
  beforeEach(() => {
    resetAdminStore()
    unlockAdmin(getExpectedAdminKey())
  })

  it('lista eventos e solicita confirmação ao mover evento publicado para revisão', async () => {
    renderAdminPath('/admin/eventos')

    expect(await screen.findByRole('heading', { name: 'Eventos' })).toBeInTheDocument()

    const reviewButtons = screen.getAllByRole('button', { name: 'Mover p/ revisão' })
    fireEvent.click(reviewButtons[0])

    const dialog = screen.getByRole('dialog')
    const confirmButton = dialog.querySelector('button:last-child') as HTMLButtonElement
    fireEvent.click(confirmButton)

    expect(screen.getAllByText('Em revisão').length).toBeGreaterThan(0)
  })

  it('cria evento com endereço avulso pelas etapas do formulário', async () => {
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

    expect(await screen.findByRole('heading', { name: 'Eventos' })).toBeInTheDocument()
    expect(screen.getByText('Feira Cultural Teste')).toBeInTheDocument()
  })
})
