import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PhotoViewer } from '@/features/places/components/PhotoViewer'

const photos = ['/um.jpg', '/dois.jpg', '/tres.jpg']

function renderViewer(list = photos, initialIndex = 0) {
  const onClose = vi.fn()

  render(
    <PhotoViewer
      photos={list}
      placeName="Mercado"
      initialIndex={initialIndex}
      onClose={onClose}
    />,
  )

  return onClose
}

const current = () => screen.getByRole('img').getAttribute('src')

describe('PhotoViewer', () => {
  it('abre na foto escolhida e mostra o contador', () => {
    renderViewer(photos, 1)

    expect(current()).toBe('/dois.jpg')
    expect(screen.getByText('2 de 3')).toBeInTheDocument()
  })

  it('navega pelos botões e dá a volta no fim', () => {
    renderViewer(photos, 2)

    fireEvent.click(screen.getByRole('button', { name: 'Próxima foto' }))
    expect(current()).toBe('/um.jpg')

    fireEvent.click(screen.getByRole('button', { name: 'Foto anterior' }))
    expect(current()).toBe('/tres.jpg')
  })

  it('navega pelas setas do teclado', () => {
    renderViewer()

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' })

    expect(current()).toBe('/dois.jpg')
  })

  it('troca de foto ao deslizar o dedo', () => {
    renderViewer()
    const stage = screen.getByRole('img').parentElement as HTMLElement

    fireEvent.touchStart(stage, { touches: [{ clientX: 300 }] })
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100 }] })

    expect(current()).toBe('/dois.jpg')
  })

  it('fecha pelo botão', () => {
    const onClose = renderViewer()

    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('fecha ao clicar numa área vazia, mas não ao clicar na foto', () => {
    const onClose = renderViewer()

    fireEvent.click(screen.getByRole('img'))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('dialog').firstElementChild as HTMLElement)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('não mostra as setas quando há uma foto só', () => {
    renderViewer(['/um.jpg'])

    expect(
      screen.queryByRole('button', { name: 'Próxima foto' }),
    ).not.toBeInTheDocument()
  })
})
