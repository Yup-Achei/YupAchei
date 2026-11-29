import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SectionHeader } from '@/components/ui/SectionHeader'

describe('SectionHeader', () => {
  it('mostra título com id, pílula de contagem e conteúdo à direita', () => {
    render(<SectionHeader title="Locais" id="locais" badge={3} aside={<span>Ver mais</span>} />)

    expect(screen.getByRole('heading', { level: 2, name: 'Locais' })).toHaveAttribute('id', 'locais')
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Ver mais')).toBeInTheDocument()
  })

  it('sem pílula quando não há contagem', () => {
    render(<SectionHeader title="Eventos" />)

    expect(screen.getByRole('heading', { name: 'Eventos' }).parentElement?.children).toHaveLength(1)
  })
})
