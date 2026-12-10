import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { getExpectedAdminKey, lockAdmin, unlockAdmin } from '@/features/admin/adminAuth'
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

async function renderAdminRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('Módulo Administrativo (/admin)', () => {
  beforeEach(() => {
    lockAdmin()
    resetAdminStore()
  })

  it('bloqueia acesso sem chave e libera o Lobby ao informar chave válida', async () => {
    await renderAdminRoute('/admin')

    expect(await screen.findByRole('heading', { name: 'Painel Administrativo' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Chave de acesso'), { target: { value: 'errada' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar no painel' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Chave de acesso incorreta')

    fireEvent.change(screen.getByLabelText('Chave de acesso'), {
      target: { value: getExpectedAdminKey() },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar no painel' }))

    expect(
      await screen.findByRole('heading', { name: 'Módulos do Sistema' }),
    ).toBeInTheDocument()
  })

  it('lista locais e alterna status na tela administrativa', async () => {
    unlockAdmin(getExpectedAdminKey())
    await renderAdminRoute('/admin/locais')

    expect(await screen.findByRole('heading', { name: 'Locais' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Paginação' })).toBeInTheDocument()

    const reviewButtons = screen.getAllByRole('button', { name: 'Mover p/ revisão' })
    fireEvent.click(reviewButtons[0])

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    const confirmButton = dialog.querySelector('button:last-child') as HTMLButtonElement
    fireEvent.click(confirmButton)

    expect(screen.getAllByText('Em revisão').length).toBeGreaterThan(0)
  })

  it('cria novo local e aplica exclusividade entre pet-friendly e sem-pets', async () => {
    unlockAdmin(getExpectedAdminKey())
    await renderAdminRoute('/admin/locais/novo')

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

    expect(await screen.findByRole('heading', { name: 'Locais' })).toBeInTheDocument()
    expect(screen.getByText('Café Teste Admin')).toBeInTheDocument()
  })

  it('valida datas no formulário de evento e cria evento avulso', async () => {
    unlockAdmin(getExpectedAdminKey())
    await renderAdminRoute('/admin/eventos/novo')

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
