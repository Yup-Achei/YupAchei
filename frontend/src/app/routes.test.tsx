import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, it, expect } from 'vitest'


import { routes } from '@/app/routes';

function renderRoute(path: string) {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [path],
  })

  render(<RouterProvider router={memoryRouter} />)
}

describe('rotas', () => {
  it('deve abrir a página inicial', () => {
    renderRoute('/')

    expect(
      screen.getByRole('heading', { name: 'O que você procura hoje?' }),
    ).toBeInTheDocument()
  })

  it('deve abrir a categoria pelo slug', () => {
    renderRoute('/categoria/bares')

    expect(screen.getByRole('heading', { name: 'Bares' })).toBeInTheDocument()
  })

  it('deve abrir o local pelo id', () => {
    renderRoute('/local/loc-016')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Recanto do Tambaqui' }),
    ).toBeInTheDocument()
  })

  it('deve abrir o evento pelo id', () => {
    // Id que não existe: a rota abre a tela de detalhe com o aviso próprio.
    renderRoute('/evento/1')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Evento não encontrado' }),
    ).toBeInTheDocument()
  })

  it('deve abrir a página de eventos', () => {
    renderRoute('/eventos')

    expect(screen.getByRole('heading', { level: 1, name: /Agenda Cultural/ })).toBeInTheDocument()
  })

  it('deve abrir a página de favoritos', () => {
    renderRoute('/favoritos')

    expect(screen.getByRole('heading', { level: 1, name: 'Meus Favoritos' })).toBeInTheDocument()
  })

  it('deve abrir a página de busca', () => {
    renderRoute('/busca')

    expect(screen.getByRole('heading', { level: 1, name: 'Descubra novos lugares' })).toBeInTheDocument()
  })
})
