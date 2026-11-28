import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

// Categoria removida do catálogo depois do evento publicado: a tela não pode quebrar.
vi.mock('@/features/categories/categories', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/categories/categories')>()),
  findCategory: () => null,
}))

describe('EventDetailPage sem categoria conhecida', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-16T15:00:00-04:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra o selo genérico "Evento"', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/evento/evt-002'] })
    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Cinema ao Ar Livre' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Evento')).toBeInTheDocument()
  })
})
