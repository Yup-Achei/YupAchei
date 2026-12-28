import { act, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HomePage } from '@/pages/HomePage'
import { listEvents } from '@/features/events/events'
import { listPlaces } from '@/features/places/places'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

/** Fixa só o relógio, para os eventos "futuros" não mudarem com o passar dos dias. */
function setToday(isoDate: string) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(`${isoDate}T12:00:00-04:00`))
}

describe('HomePage', () => {
  it('define o título da página inicial', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(document.title).toBe(
      'YupAchei | Lugares e eventos em Porto Velho',
    )
  })

  it('lista as categorias de local', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    const names = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/categoria/'))
      // Ignora os links "Ver todos" das seções temáticas.
      .filter((link) => !link.closest('section[aria-label]'))
      .map((link) => link.textContent)

    expect(names).toEqual([
      'Cafeterias',
      'Restaurantes',
      'Bares',
      'Cultura',
      'Passeios',
      'Esportes',
    ])
    expect(screen.getByRole('link', { name: 'Restaurantes' })).toHaveAttribute(
      'href',
      '/categoria/restaurantes',
    )
  })

  it('lista os locais aprovados', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )
    const feed = within(screen.getByRole('region', { name: 'Descubra em Porto Velho' }))
    const placeLinks = feed
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/local/'))
    expect(placeLinks).toHaveLength(listPlaces().length)
    expect(feed.getByRole('link', { name: 'Recanto do Tambaqui' })).toHaveAttribute(
      'href',
      '/local/loc-016',
    )
    expect(
      screen.queryByRole('link', { name: 'Mercado Central de Porto Velho' }),
    ).not.toBeInTheDocument()
  })

  it('pagina os locais em lotes de 6 conforme o usuário rola o feed', () => {
    let observerCallback: IntersectionObserverCallback | null = null

    class MockIntersectionObserver {
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback
      }
      observe = vi.fn()
      disconnect = vi.fn()
      unobserve = vi.fn()
      takeRecords = vi.fn(() => [])
      root = null
      rootMargin = ''
      thresholds = []
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    const countRenderedPlaces = () =>
      within(screen.getByRole('region', { name: 'Descubra em Porto Velho' }))
        .getAllByRole('link')
        .filter((link) => link.getAttribute('href')?.startsWith('/local/')).length

    expect(countRenderedPlaces()).toBe(6)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Carregando mais locais...',
    )

    act(() => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })

    expect(countRenderedPlaces()).toBe(12)

    act(() => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })

    expect(countRenderedPlaces()).toBe(listPlaces().length)
    expect(
      screen.getByText('Você viu todos os locais de Porto Velho.'),
    ).toBeInTheDocument()
  })

  it('mostra as indicações do Yup Achei com o selo e sem repetir nos melhores avaliados', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    const featured = within(screen.getByRole('region', { name: 'Indicações do Yup Achei' }))
    const featuredNames = featured
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/local/'))
      .map((link) => link.getAttribute('aria-label'))
    expect(featuredNames).toHaveLength(4)
    expect(featuredNames[0]).toBe('Complexo da Estrada de Ferro Madeira-Mamoré')
    expect(featured.getAllByText('⭐ Yup indica')).toHaveLength(4)

    const topRatedNames = within(screen.getByRole('region', { name: 'Melhores avaliados' }))
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/local/'))
      .map((link) => link.getAttribute('aria-label'))
    expect(topRatedNames.length).toBeGreaterThan(0)
    expect(topRatedNames.length).toBeLessThanOrEqual(6)
    expect(topRatedNames.some((name) => featuredNames.includes(name))).toBe(false)
  })

  it('mostra as seções de baladas e de passeios ao ar livre com link só quando há mais que os cards', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    const nightlife = within(screen.getByRole('region', { name: 'Vida Noturna' }))
    expect(nightlife.getByRole('link', { name: 'Mirante Canoa Quebrada' })).toBeInTheDocument()
    // Só há um local de vida noturna no mock: o link abriria a mesma lista.
    expect(
      nightlife.queryByRole('link', { name: 'Ver todos: Vida Noturna' }),
    ).not.toBeInTheDocument()

    const outdoor = within(screen.getByRole('region', { name: 'Passeios ao ar livre' }))
    expect(outdoor.getByRole('link', { name: 'Ver todos: Passeios ao ar livre' })).toHaveAttribute(
      'href',
      '/busca?arlivre=1',
    )
    expect(
      outdoor.queryByRole('link', { name: 'Mirante Canoa Quebrada' }),
    ).not.toBeInTheDocument()
  })

  it('mostra os 4 próximos eventos, do mais próximo ao mais distante', () => {
    setToday('2026-12-07')

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    const section = within(screen.getByRole('region', { name: 'Próximos eventos' }))
    const expected = listEvents().slice(0, 4)
    const links = section
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/evento/'))

    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      expected.map((event) => `/evento/${event.id}`),
    )
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Cinema ao Ar Livre',
      'Feira Gastronômica Beira-Rio',
      'Exposição Arte Amazônica',
      'Espetáculo: Histórias do Madeira',
    ])
    expect(section.getByRole('link', { name: 'Ver mais: Próximos eventos' })).toHaveAttribute(
      'href',
      '/eventos',
    )
  })

  it('sem eventos futuros, não mostra a seção de eventos', () => {
    setToday('2030-01-01')

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.queryByRole('region', { name: 'Próximos eventos' })).not.toBeInTheDocument()
  })

  it('não põe "Ver mais" em "Descubra", que já lista todos os locais', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.queryByRole('link', { name: 'Ver mais locais' })).not.toBeInTheDocument()
  })
})
