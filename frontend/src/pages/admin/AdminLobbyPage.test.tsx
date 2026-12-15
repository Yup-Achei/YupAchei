import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { getExpectedAdminKey, lockAdmin } from '@/features/admin/adminAuth'
import { resetAdminStore } from '@/features/admin/adminStore'

function renderAdminLobby() {
  const router = createMemoryRouter(routes, { initialEntries: ['/admin'] })
  render(<RouterProvider router={router} />)
}

describe('AdminLobbyPage (/admin)', () => {
  beforeEach(() => {
    lockAdmin()
    resetAdminStore()
  })

  it('bloqueia acesso sem chave e libera o Lobby ao informar chave válida', async () => {
    renderAdminLobby()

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
})
