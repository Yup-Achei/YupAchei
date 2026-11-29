import { fireEvent, render, screen } from '@testing-library/react'
import { Heart } from 'lucide-react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { EmptyState } from '@/components/ui/EmptyState'

describe('EmptyState', () => {
  it('mostra título, mensagem, link e botão', () => {
    const onClear = vi.fn()
    render(
      <MemoryRouter>
        <EmptyState
          icon={Heart}
          title="Nada por aqui"
          message="Tente outro filtro."
          actions={[
            { label: 'Explorar lugares', to: '/' },
            { label: 'Limpar filtros', onClick: onClear, variant: 'soft' },
          ]}
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Nada por aqui' })).toBeInTheDocument()
    expect(screen.getByText('Tente outro filtro.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar lugares' })).toHaveAttribute('href', '/')

    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))

    expect(onClear).toHaveBeenCalledOnce()
  })

  it('sem ações nem mensagem, mostra só o título; aceita h1 e borda sólida', () => {
    render(<EmptyState icon={Heart} title="Não encontrado" tone="solid" headingLevel="h1" />)

    const heading = screen.getByRole('heading', { level: 1, name: 'Não encontrado' })
    expect(heading.closest('section')).not.toHaveClass('border-dashed')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
