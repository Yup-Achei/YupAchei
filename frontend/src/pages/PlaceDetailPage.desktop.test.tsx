import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

function renderPlace(id: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [`/local/${id}`],
  })

  render(<RouterProvider router={router} />)
}

describe('PlaceDetailPage no desktop', () => {
  beforeEach(() => {
    // O jsdom não tem matchMedia: aqui ele responde como uma tela larga.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(min-width: 1024px)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mostra o título, as ações e o mosaico com a galeria', () => {
    renderPlace('loc-001')

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Complexo da Estrada de Ferro Madeira-Mamoré',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Ver no mapa' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Compartilhar' }),
    ).toBeInTheDocument()

    const photos = screen.getByRole('region', { name: 'Fotos' })
    expect(
      within(photos).getAllByRole('img', { name: /^Foto \d de/ }),
    ).toHaveLength(3)
  })

  it('mantém os horários e o mapa em "Como chegar"', async () => {
    renderPlace('loc-002')

    expect(
      screen.getByRole('region', { name: 'Horários de funcionamento' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Como chegar' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('region', { name: /^Mapa de/ }, { timeout: 4000 }),
    ).toBeInTheDocument()
  })

  it('abre a foto clicada no visualizador e fecha', () => {
    renderPlace('loc-001')

    fireEvent.click(
      screen.getByRole('button', { name: 'Ampliar foto 2 da galeria' }),
    )

    const viewer = screen.getByRole('dialog', { name: /^Fotos de/ })
    expect(within(viewer).getByText('3 de 4')).toBeInTheDocument()

    fireEvent.click(within(viewer).getByRole('button', { name: 'Fechar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('marca o local como favorito', () => {
    renderPlace('loc-001')
    const button = screen.getByRole('button', { name: 'Favoritar' })

    fireEvent.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button.querySelector('svg')).toHaveClass('animate-pop')
  })
})
