import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHero } from '@/components/ui/PageHero'

describe('PageHero', () => {
  it('mostra título, subtítulo, imagem decorativa e conteúdo extra', () => {
    const { container } = render(
      <PageHero title="Agenda" subtitle="Próximos rolês" image="/foto.jpg" tone="brand" size="lg">
        <button type="button">Buscar</button>
      </PageHero>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Agenda' })).toBeInTheDocument()
    expect(screen.getByText('Próximos rolês')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute('src', '/foto.jpg')
  })

  it('sem imagem, fica só o fundo', () => {
    const { container } = render(<PageHero title="Agenda" subtitle="Próximos rolês" />)

    expect(container.querySelector('img')).toBeNull()
  })
})
