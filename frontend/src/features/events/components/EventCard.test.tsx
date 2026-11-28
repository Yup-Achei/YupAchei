import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { EventCard } from '@/features/events/components/EventCard'
import { findEvent } from '@/features/events/events'

const now = new Date('2026-12-16T15:00:00-04:00')

describe('EventCard', () => {
  it('exibe título, categoria, bairro, preço gratuito e link para detalhe', () => {
    const event = findEvent('evt-002', now)

    if (!event) {
      throw new Error('Evento evt-002 não encontrado')
    }

    render(
      <MemoryRouter>
        <EventCard event={event} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Cinema ao Ar Livre' })).toHaveAttribute(
      'href',
      '/evento/evt-002',
    )
    expect(screen.getByText('Cultura')).toBeInTheDocument()
    expect(screen.getByText('Gratuito')).toBeInTheDocument()
    expect(screen.getByText('Centro')).toBeInTheDocument()
    expect(screen.getByText('19/12 · 19:00')).toBeInTheDocument()
  })

  it('mostra valor mínimo e nome do local livre quando bairro é nulo', () => {
    const event = findEvent('evt-008', now)

    if (!event) {
      throw new Error('Evento evt-008 não encontrado')
    }

    render(
      <MemoryRouter>
        <EventCard event={event} />
      </MemoryRouter>,
    )

    expect(screen.getByText('A partir de R$ 20')).toBeInTheDocument()
    expect(screen.getByText('Mirantes I, II e III')).toBeInTheDocument()
  })
})
