import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

const failing = vi.hoisted(() => ({ layout: false }))

vi.mock('@/pages/HomePage', () => ({
  HomePage: () => {
    throw new Error('falha simulada na tela')
  },
}))

vi.mock('@/components/layout/CitySelect', () => ({
  CitySelect: () => {
    if (failing.layout) {
      throw new Error('falha simulada no layout')
    }
    return null
  },
}))

function renderHome() {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
}

describe('ErrorPage', () => {
  beforeEach(() => {
    failing.layout = false
    // O React e o roteador registram o erro simulado no console.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('quando uma tela falha, avisa em português e mantém o menu', () => {
    renderHome()

    expect(screen.getByRole('heading', { level: 1, name: 'Algo deu errado' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument()
  })

  it('quando o próprio layout falha, ainda mostra o aviso', () => {
    failing.layout = true

    renderHome()

    expect(screen.getByRole('heading', { level: 1, name: 'Algo deu errado' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument()
  })
})
