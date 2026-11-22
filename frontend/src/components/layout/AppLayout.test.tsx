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

    for (const label of ['Início', 'Eventos', 'Favoritos', 'Yupy AI', 'Seguindo', 'Perfil']) {
      expect(within(bottomNav).getByText(label)).toBeInTheDocument()
      expect(within(desktopNav).getByText(label)).toBeInTheDocument()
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
