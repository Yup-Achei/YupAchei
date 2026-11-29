import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { FadeInImage } from '@/components/ui/FadeInImage'

describe('FadeInImage', () => {
  it('começa invisível e aparece ao carregar, repassando o onLoad', () => {
    const onLoad = vi.fn()
    render(<FadeInImage src="/foto.jpg" alt="Foto" className="object-cover" onLoad={onLoad} />)
    const image = screen.getByRole('img', { name: 'Foto' })

    expect(image).toHaveClass('opacity-0', 'object-cover')
    expect(image).toHaveAttribute('data-loaded', 'false')

    fireEvent.load(image)

    expect(image).toHaveClass('opacity-100')
    expect(onLoad).toHaveBeenCalledOnce()
  })

  it('também aparece em erro, repassando o onError', () => {
    const onError = vi.fn()
    render(<FadeInImage src="/quebrada.jpg" alt="Foto" onError={onError} />)
    const image = screen.getByRole('img', { name: 'Foto' })

    fireEvent.error(image)

    expect(image).toHaveAttribute('data-loaded', 'true')
    expect(onError).toHaveBeenCalledOnce()
  })

  it('já carregada (cache) aparece sem esperar o evento', () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    const width = vi
      .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
      .mockReturnValue(640)
    render(<FadeInImage src="/cache.jpg" alt="Foto" />)

    expect(screen.getByRole('img', { name: 'Foto' })).toHaveClass('opacity-100')

    complete.mockRestore()
    width.mockRestore()
  })
})
