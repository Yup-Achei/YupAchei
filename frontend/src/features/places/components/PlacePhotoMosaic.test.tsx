import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PlacePhotoMosaic } from '@/features/places/components/PlacePhotoMosaic'
import { findPlace, type Place } from '@/features/places/places'

/** O mock só tem 0 ou 3 fotos na galeria; os outros casos são montados aqui. */
function placeWithGallery(total: number): Place {
  const place = findPlace('loc-001')

  if (!place) {
    throw new Error('Local loc-001 não encontrado')
  }

  const galeria = Array.from({ length: total }, (_, i) => `/foto-${i}.jpg`)

  return { ...place, imagens: { principal: '/principal.jpg', galeria } }
}

function renderMosaic(total: number, onOpenPhoto = vi.fn()) {
  render(
    <PlacePhotoMosaic
      place={placeWithGallery(total)}
      onOpenPhoto={onOpenPhoto}
    />,
  )

  const region = screen.getByRole('region', { name: 'Fotos' })

  return [...region.querySelectorAll('img')]
}

describe('PlacePhotoMosaic', () => {
  it('estica a foto principal quando não há galeria', () => {
    const images = renderMosaic(0)

    expect(images).toHaveLength(1)
    expect(images[0].closest('button')).toHaveClass('col-span-4')
  })

  it.each([1, 2, 3])('divide o topo com %i foto(s) extra(s)', (total) => {
    const images = renderMosaic(total)

    expect(images).toHaveLength(total + 1)
    expect(images[0].closest('button')).toHaveClass('col-span-2')
  })

  it('mostra no máximo 3 fotos da galeria', () => {
    expect(renderMosaic(5)).toHaveLength(4)
  })

  it('avisa qual foto foi clicada', () => {
    const onOpenPhoto = vi.fn()
    renderMosaic(3, onOpenPhoto)

    fireEvent.click(
      screen.getByRole('button', { name: 'Ampliar foto 2 da galeria' }),
    )

    expect(onOpenPhoto).toHaveBeenCalledWith(2)
  })

  it('oferece ver todas quando há mais fotos do que o mosaico mostra', () => {
    renderMosaic(5)

    expect(
      screen.getByRole('button', { name: 'Ver todas as 6 fotos' }),
    ).toBeInTheDocument()
  })
})
