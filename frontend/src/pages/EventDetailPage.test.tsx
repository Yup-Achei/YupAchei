import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

function renderEvent(id: string) {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [`/evento/${id}`],
  })
  render(<RouterProvider router={memoryRouter} />)
  return memoryRouter
}

// Sem matchMedia no jsdom, vale o layout de celular.
describe('EventDetailPage no celular', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-16T15:00:00-04:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra os dados do evento com link para o local cadastrado', async () => {
    const router = renderEvent('evt-002')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Cinema ao Ar Livre' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Cinema ao Ar Livre | YupAchei')
    expect(screen.getByText('Cultura')).toBeInTheDocument()
    expect(screen.getByText('Sábado, 19 de dezembro · 19:00 às 21:30')).toBeInTheDocument()
    expect(screen.getAllByText('Gratuito').length).toBeGreaterThan(0)
    expect(
      screen.getByText(/Rua Dom Pedro II, s\/n · Centro, Porto Velho - RO/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Garantir ingresso' })).not.toBeInTheDocument()

    const tags = within(screen.getByRole('list', { name: 'Características do evento' }))
    expect(tags.getByText('Bom pra família')).toBeInTheDocument()
    expect(screen.getByText(/Sessão gratuita de cinema/)).toBeInTheDocument()
    expect(screen.getByText('Organizador simulado')).toBeInTheDocument()
    // O mapa é carregado sob demanda (lazy).
    expect(
      await screen.findByRole('region', { name: "Mapa de Praça das Três Caixas d'Água" }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver no mapa' })).toHaveAttribute(
      'href',
      expect.stringContaining('google.com/maps'),
    )

    fireEvent.click(screen.getByRole('link', { name: "Praça das Três Caixas d'Água" }))

    expect(router.state.location.pathname).toBe('/local/loc-002')
  })

  it('mostra local livre sem link e o preço mínimo', () => {
    renderEvent('evt-008')

    expect(screen.getByText('Mirantes I, II e III').tagName).toBe('SPAN')
    expect(screen.queryByRole('link', { name: 'Mirantes I, II e III' })).not.toBeInTheDocument()
    expect(screen.getAllByText('A partir de R$ 20').length).toBeGreaterThan(0)
    expect(screen.getByText('Sábado, 16 de janeiro · 20:00 às 01:00')).toBeInTheDocument()
  })

  it('oferece o link de ingresso em nova aba quando existe', () => {
    renderEvent('evt-005')

    const ticket = screen.getByRole('link', { name: 'Garantir ingresso' })
    expect(ticket).toHaveAttribute('href', 'https://exemplo.com/ingresso/historias-do-madeira')
    expect(ticket).toHaveAttribute('target', '_blank')
    expect(ticket).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('favorita pelo topo e pelo botão do fim da tela', () => {
    renderEvent('evt-002')

    const heroFavorite = screen.getByRole('button', { name: 'Favoritar' })
    expect(heroFavorite).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar aos favoritos' }))

    expect(heroFavorite).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Remover dos favoritos' })).toBeInTheDocument()
  })

  it('amplia a foto do evento', () => {
    renderEvent('evt-002')

    fireEvent.click(screen.getByRole('button', { name: 'Ampliar a foto principal' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('volta para a lista de eventos quando aberto direto pela URL', () => {
    const router = renderEvent('evt-002')

    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))

    expect(router.state.location.pathname).toBe('/eventos')
  })

  it.each([
    ['inexistente', 'evt-999'],
    ['já encerrado', 'evt-001'],
  ])('mostra o aviso de evento %s', async (_caso, id) => {
    renderEvent(id)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Evento não encontrado' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Evento não encontrado | YupAchei')
    expect(screen.getByRole('link', { name: 'Ver próximos eventos' })).toHaveAttribute(
      'href',
      '/eventos',
    )
  })
})
