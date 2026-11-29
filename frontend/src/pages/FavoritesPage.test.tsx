import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { toggleFavorite } from '@/features/favorites/favoritesStore'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

function favoriteTitles() {
  return screen
    .queryAllByRole('listitem')
    .map((item) => within(item).getAllByRole('link')[0].getAttribute('aria-label'))
}

describe('FavoritesPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-16T15:00:00-04:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('sem favoritos, convida a explorar lugares e eventos', () => {
    renderAt('/favoritos')

    expect(screen.getByRole('heading', { level: 1, name: 'Meus Favoritos' })).toBeInTheDocument()
    expect(document.title).toBe('Meus Favoritos | YupAchei')
    expect(screen.getByText('0 favoritos')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Você ainda não tem favoritos' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar lugares' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Ver eventos' })).toHaveAttribute('href', '/eventos')
  })

  it('lista os favoritos do mais recente, filtra pelas abas e ignora evento encerrado', () => {
    toggleFavorite('local', 'loc-001', new Date('2026-12-16T10:00:00Z'))
    toggleFavorite('evento', 'evt-001', new Date('2026-12-16T10:30:00Z'))
    toggleFavorite('evento', 'evt-002', new Date('2026-12-16T11:00:00Z'))
    const router = renderAt('/favoritos')

    expect(screen.getByText('2 favoritos')).toBeInTheDocument()
    expect(favoriteTitles()).toEqual([
      'Cinema ao Ar Livre',
      'Complexo da Estrada de Ferro Madeira-Mamoré',
    ])

    fireEvent.click(screen.getByRole('button', { name: /^Eventos/ }))

    expect(router.state.location.search).toBe('?tipo=eventos')
    expect(favoriteTitles()).toEqual(['Cinema ao Ar Livre'])

    fireEvent.click(screen.getByRole('button', { name: /^Lugares/ }))

    expect(favoriteTitles()).toEqual(['Complexo da Estrada de Ferro Madeira-Mamoré'])

    fireEvent.click(screen.getByRole('button', { name: /^Todos/ }))

    expect(router.state.location.search).toBe('')
    expect(favoriteTitles()).toHaveLength(2)
  })

  it('mostra aviso próprio na aba vazia', () => {
    toggleFavorite('local', 'loc-001')
    renderAt('/favoritos?tipo=eventos')

    expect(screen.getByText('1 favorito')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nada por aqui' })).toBeInTheDocument()
    expect(screen.getByText('Nenhum evento favoritado ainda.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver eventos' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Explorar lugares' })).not.toBeInTheDocument()
  })

  it('mostra só o convite de lugares na aba de lugares vazia', () => {
    toggleFavorite('evento', 'evt-002')
    renderAt('/favoritos?tipo=lugares')

    expect(screen.getByText('Nenhum lugar favoritado ainda.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar lugares' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ver eventos' })).not.toBeInTheDocument()
  })

  it('remove da lista ao desfavoritar pelo coração do card', () => {
    toggleFavorite('local', 'loc-001')
    renderAt('/favoritos')

    fireEvent.click(screen.getByRole('button', { name: 'Remover dos favoritos' }))

    expect(screen.getByRole('heading', { name: 'Você ainda não tem favoritos' })).toBeInTheDocument()
  })

  it('favorito feito na lista de eventos aparece em Favoritos e continua depois de recarregar', () => {
    const router = renderAt('/eventos')
    const card = screen.getByRole('link', { name: 'Cinema ao Ar Livre' })

    fireEvent.click(within(card).getByRole('button', { name: 'Salvar favorito' }))

    // O clique no coração não abre o detalhe.
    expect(router.state.location.pathname).toBe('/eventos')
    const savedButton = within(card).getByRole('button', { name: 'Remover dos favoritos' })
    expect(savedButton).toHaveAttribute('aria-pressed', 'true')
    expect(savedButton.querySelector('svg')).toHaveClass('animate-pop')
    fireEvent.animationEnd(savedButton)
    expect(savedButton.querySelector('svg')).not.toHaveClass('animate-pop')

    fireEvent.click(screen.getAllByRole('link', { name: 'Favoritos' })[0])

    expect(router.state.location.pathname).toBe('/favoritos')
    expect(favoriteTitles()).toEqual(['Cinema ao Ar Livre'])

    // "Recarregar": monta o app do zero; a lista vem do localStorage.
    cleanup()
    renderAt('/favoritos')

    expect(favoriteTitles()).toEqual(['Cinema ao Ar Livre'])
  })

  it('favorito feito no detalhe do local aparece em Favoritos', () => {
    renderAt('/local/loc-001')

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar aos favoritos' }))

    expect(screen.getByRole('button', { name: 'Remover dos favoritos' })).toBeInTheDocument()

    cleanup()
    renderAt('/favoritos')

    expect(favoriteTitles()).toEqual(['Complexo da Estrada de Ferro Madeira-Mamoré'])
  })
})
