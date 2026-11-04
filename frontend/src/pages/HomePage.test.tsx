import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HomePage } from '@/pages/HomePage'
import { listPlaces } from '@/features/places/places'

afterEach(() => {
  vi.unstubAllGlobals()
})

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
    const placeLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/local/'))
    expect(placeLinks).toHaveLength(listPlaces().length)
    expect(screen.getByRole('link', { name: 'Recanto do Tambaqui' })).toHaveAttribute(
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
      screen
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
})
