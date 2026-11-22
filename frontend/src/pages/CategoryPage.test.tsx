import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

describe('CategoryPage', () => {
  it('filtra os passeios do Centro', () => {
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/categoria/passeios?bairro=Centro'],
    })

    render(<RouterProvider router={memoryRouter} />)

    expect(screen.getByRole('link', { name: "Praça das Três Caixas d'Água" })).toBeInTheDocument()
    expect(
      screen.queryByRole('link', {
        name: 'Parque Natural de Porto Velho (Parque Ecológico)',
      }),
    ).not.toBeInTheDocument()
  })

  it('filtra os eventos de cultura pela data', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))

    try {
      const memoryRouter = createMemoryRouter(routes, {
        initialEntries: ['/categoria/cultura?data=2026-10-24'],
      })

      render(<RouterProvider router={memoryRouter} />)

      expect(screen.getByRole('link', { name: 'Cinema ao Ar Livre' })).toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Exposição Arte Amazônica' }),
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('carrega categoria exclusiva de evento e oculta seção de locais', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))

    try {
      const memoryRouter = createMemoryRouter(routes, {
        initialEntries: ['/categoria/musica'],
      })

      render(<RouterProvider router={memoryRouter} />)

      expect(screen.getByRole('heading', { name: 'Música', level: 1 })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Noite de Música Regional' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Locais' })).not.toBeInTheDocument()
      expect(document.title).toBe('Música | YupAchei')
    } finally {
      vi.useRealTimers()
    }
  })

  it('permite navegar entre categorias pela faixa horizontal', () => {
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/categoria/passeios?bairro=Centro'],
    })

    render(<RouterProvider router={memoryRouter} />)

    const nav = screen.getByRole('navigation', { name: 'Categorias' })
    expect(nav.querySelector('[aria-current="page"]')).toHaveTextContent('Passeios')

    fireEvent.click(screen.getByRole('link', { name: 'Cafeterias' }))

    expect(screen.getByRole('heading', { name: 'Cafeterias', level: 1 })).toBeInTheDocument()
    expect(memoryRouter.state.location.search).toBe('')
  })

  it('filtra locais e eventos por bairro, atalho de data e limpa filtros ativos', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))

    try {
      const memoryRouter = createMemoryRouter(routes, {
        initialEntries: ['/categoria/cultura'],
      })

      render(<RouterProvider router={memoryRouter} />)

      fireEvent.click(screen.getByRole('button', { name: 'Centro' }))

      expect(screen.getByRole('link', { name: 'Cinema ao Ar Livre' })).toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Exposição Arte Amazônica' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Mercado Cultural de Porto Velho' })).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))

      expect(screen.getByRole('link', { name: 'Mercado Cultural de Porto Velho' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Exposição Arte Amazônica' })).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Fim de semana' }))

      expect(screen.getByRole('link', { name: 'Cinema ao Ar Livre' })).toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Exposição Arte Amazônica' }),
      ).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Todas' }))

      expect(screen.getByRole('link', { name: 'Exposição Arte Amazônica' })).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Data' }))
      fireEvent.click(screen.getByRole('button', { name: '24/10/2026' }))

      expect(screen.getByRole('link', { name: 'Cinema ao Ar Livre' })).toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Exposição Arte Amazônica' }),
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('exibe resumo humanizado e alterna entre Todos, Locais e Eventos em categorias mistas', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))

    try {
      const memoryRouter = createMemoryRouter(routes, {
        initialEntries: ['/categoria/esportes'],
      })

      render(<RouterProvider router={memoryRouter} />)

      expect(
        screen.getByText('4 locais e 1 evento em Porto Velho'),
      ).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /^Locais/ }))

      expect(screen.getByRole('link', { name: 'Parque da Cidade' })).toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Corrida Noturna 5K' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('heading', { name: /^Locais/ }),
      ).not.toBeInTheDocument()
      expect(screen.getByText('4 locais em Porto Velho')).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /^Eventos/ }))

      expect(
        screen.queryByRole('link', { name: 'Parque da Cidade' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'Corrida Noturna 5K' }),
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('heading', { name: /^Eventos/ }),
      ).not.toBeInTheDocument()
      expect(screen.getByText('1 evento em Porto Velho')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
