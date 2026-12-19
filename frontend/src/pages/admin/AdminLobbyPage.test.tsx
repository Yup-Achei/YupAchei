import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { lockAdmin } from '@/features/admin/adminAuth'
import { ApiClientError } from '@/services/apiClient'
import * as adminCatalogService from '@/services/adminCatalogService'

function renderAdminLobby() {
  const router = createMemoryRouter(routes, { initialEntries: ['/admin'] })
  render(<RouterProvider router={router} />)
}

describe('AdminLobbyPage (/admin)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    lockAdmin()
  })

  it('bloqueia acesso sem chave e libera o Lobby ao informar chave válida na API', async () => {
    vi.spyOn(adminCatalogService, 'verifyAdminSession')
      .mockRejectedValueOnce(new ApiClientError('Unauthorized', 401))
      .mockResolvedValueOnce(undefined)
    vi.spyOn(adminCatalogService, 'fetchAdminPlaces').mockResolvedValue([])
    vi.spyOn(adminCatalogService, 'fetchAdminEvents').mockResolvedValue([])

    renderAdminLobby()

    expect(await screen.findByRole('heading', { name: 'Painel Administrativo' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Chave de acesso'), { target: { value: 'errada' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar no painel' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Chave de acesso incorreta')

    fireEvent.change(screen.getByLabelText('Chave de acesso'), {
      target: { value: 'yup-admin-dev' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar no painel' }))

    expect(
      await screen.findByRole('heading', { name: 'Módulos do Sistema' }),
    ).toBeInTheDocument()
  })
})
