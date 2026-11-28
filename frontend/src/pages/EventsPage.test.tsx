import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

function renderEventsPage(initialEntry = '/eventos') {
  const memoryRouter = createMemoryRouter(routes, { initialEntries: [initialEntry] })
  render(<RouterProvider router={memoryRouter} />)
  return memoryRouter
}

function listedEventTitles() {
  const list = screen.getByRole('region', { name: 'Próximos eventos em Porto Velho' })
  return within(list)
    .queryAllByRole('link')
    .map((link) => link.getAttribute('aria-label'))
}

describe('EventsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-16T15:00:00-04:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra o hero da agenda e todos os próximos eventos em ordem de data', () => {
    renderEventsPage()

    expect(
      screen.getByRole('heading', { level: 1, name: /Agenda Cultural/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('7 eventos')).toBeInTheDocument()
    expect(listedEventTitles()).toEqual([
      'Cinema ao Ar Livre',
      'Feira Gastronômica Beira-Rio',
      'Exposição Arte Amazônica',
      'Espetáculo: Histórias do Madeira',
      'Corrida Noturna 5K',
      'Noite de Música Regional',
      'Forró nos Mirantes',
    ])
  })

  it('filtra por várias categorias e guarda a escolha na URL', () => {
    const router = renderEventsPage()

    fireEvent.click(screen.getByRole('checkbox', { name: 'Teatro' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Música' }))

    expect(listedEventTitles()).toEqual([
      'Espetáculo: Histórias do Madeira',
      'Noite de Música Regional',
    ])
    expect(screen.getByText('2 eventos')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?categoria=teatro&categoria=musica')

    fireEvent.click(screen.getByRole('checkbox', { name: 'Teatro' }))

    expect(listedEventTitles()).toEqual(['Noite de Música Regional'])
  })

  it('busca pela localização e limpa todos os filtros', () => {
    const router = renderEventsPage('/eventos?categoria=teatro')

    fireEvent.click(screen.getByRole('checkbox', { name: 'Teatro' }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar por local ou bairro' }), {
      target: { value: 'olaria' },
    })

    expect(listedEventTitles()).toEqual([
      'Espetáculo: Histórias do Madeira',
      'Corrida Noturna 5K',
      'Noite de Música Regional',
    ])

    fireEvent.click(screen.getAllByRole('button', { name: 'Limpar filtros' })[0])

    expect(router.state.location.search).toBe('')
    expect(listedEventTitles()).toHaveLength(7)
  })

  it('aplica o atalho de data a partir da URL', () => {
    renderEventsPage('/eventos?data=2026-12-19')

    expect(screen.getByRole('button', { name: 'Hoje' })).toHaveAttribute('aria-pressed', 'false')
    expect(listedEventTitles()).toEqual(['Cinema ao Ar Livre'])
    expect(screen.getByText('1 evento')).toBeInTheDocument()
  })

  it('avisa quando nenhum evento atende aos filtros', () => {
    renderEventsPage('/eventos?local=inexistente')

    expect(
      screen.getByText('Nenhum evento encontrado para os filtros selecionados.'),
    ).toBeInTheDocument()
    expect(screen.getByText('0 eventos')).toBeInTheDocument()

    const clearButtons = screen.getAllByRole('button', { name: 'Limpar filtros' })
    fireEvent.click(clearButtons[clearButtons.length - 1])

    expect(listedEventTitles()).toHaveLength(7)
  })

  it('abre e fecha o painel de filtros no mobile', () => {
    renderEventsPage('/eventos?categoria=festas')

    const toggle = screen.getByRole('button', { name: /^Filtros/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveTextContent('1')

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })
})
