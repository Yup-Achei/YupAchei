import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

function renderEvent(id: string) {
  const router = createMemoryRouter(routes, { initialEntries: [`/evento/${id}`] })
  render(<RouterProvider router={router} />)
}

describe('EventDetailPage no desktop', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-16T15:00:00-04:00'))
    // O jsdom não tem matchMedia: aqui ele responde como uma tela larga.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(min-width: 1024px)',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('mostra cabeçalho com ações, foto e cartões de quando e ingresso', () => {
    renderEvent('evt-005')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Espetáculo: Histórias do Madeira' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver no mapa' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Compartilhar' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Foto' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Quando' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Ingresso' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Garantir ingresso' })).toHaveAttribute(
      'target',
      '_blank',
    )
    expect(screen.queryByRole('button', { name: 'Adicionar aos favoritos' })).not.toBeInTheDocument()
  })

  it('alterna o favorito no cabeçalho', () => {
    renderEvent('evt-002')

    const favorite = screen.getByRole('button', { name: 'Favoritar' })
    fireEvent.click(favorite)

    expect(favorite).toHaveAttribute('aria-pressed', 'true')
  })

  it('copia o link quando não há folha de compartilhamento', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    try {
      renderEvent('evt-002')

      fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

      expect(await screen.findByRole('status')).toHaveTextContent('Link copiado')
      expect(writeText).toHaveBeenCalledWith(window.location.href)
    } finally {
      Reflect.deleteProperty(navigator, 'clipboard')
    }
  })

  it('amplia a foto e fecha o visualizador', () => {
    renderEvent('evt-002')

    fireEvent.click(screen.getByRole('button', { name: 'Ampliar a foto principal' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
