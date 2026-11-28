import { act, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('rolagem ao navegar', () => {
  // O jsdom não implementa scrollTo; o teste só observa as chamadas.
  const scrollTo = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('scrollTo', scrollTo)
  })

  afterEach(() => {
    scrollTo.mockReset()
    vi.unstubAllGlobals()
  })

  it('deve abrir o detalhe do local no topo', async () => {
    const router = renderRoute('/')
    scrollTo.mockClear()

    await act(() => router.navigate('/local/loc-016'))

    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('deve manter a rolagem ao filtrar uma categoria', () => {
    const router = renderRoute('/categoria/bares?bairro=Centro')
    scrollTo.mockClear()

    fireEvent.click(screen.getAllByRole('button', { name: /todos/i })[0]!)

    expect(router.state.location.search).not.toContain('bairro')
    expect(scrollTo).not.toHaveBeenCalled()
  })
})
