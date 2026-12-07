import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'

function renderAt(path: string) {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [path],
  })

  render(<RouterProvider router={memoryRouter} />)
}

describe('layout', () => {
  it('mantém o cabeçalho e a barra na busca', () => {
    renderAt('/busca')

    const bottomNav = screen.getByRole('navigation', { name: 'Principal' })

    expect(screen.getByText('YupAchei')).toBeInTheDocument()
    expect(within(bottomNav).getByRole('link', { name: 'Início' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Buscar' })).toBeInTheDocument()
  })

  it('mostra a barra inferior só em telas pequenas e a navegação no cabeçalho em telas maiores', () => {
    renderAt('/')

    const bottomNav = screen.getByRole('navigation', { name: 'Principal' })
    const desktopNav = screen.getByRole('navigation', {
      name: 'Principal (desktop)',
    })

    expect(bottomNav).toHaveClass('md:hidden')
    expect(desktopNav).toHaveClass('hidden', 'md:flex')

    for (const label of ['Início', 'Eventos', 'Favoritos']) {
      expect(within(bottomNav).getByRole('link', { name: label })).toBeInTheDocument()
      expect(within(desktopNav).getByRole('link', { name: label })).toBeInTheDocument()
    }
  })

  it('mostra no menu só itens que levam a uma tela', () => {
    renderAt('/')

    for (const nav of [
      screen.getByRole('navigation', { name: 'Principal' }),
      screen.getByRole('navigation', { name: 'Principal (desktop)' }),
    ]) {
      expect(within(nav).queryAllByRole('button')).toHaveLength(0)
      expect(within(nav).getAllByRole('link').map((link) => link.textContent)).toEqual([
        'Início',
        'Eventos',
        'Favoritos',
      ])
    }
  })

  it('alinha o conteúdo com a largura do menu superior', () => {
    renderAt('/')

    const headerInner = screen.getByRole('banner').firstElementChild
    const main = screen.getByRole('main')
    const content = main.firstElementChild

    expect(headerInner).toHaveClass('max-w-4xl')
    expect(content).toHaveClass('max-w-4xl')
    expect(main).not.toHaveClass('max-w-4xl')
  })
})
