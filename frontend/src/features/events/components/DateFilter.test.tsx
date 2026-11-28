import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DateFilter } from '@/features/events/components/DateFilter'

describe('DateFilter', () => {
  it('marca o atalho ativo e avisa a troca de atalho', () => {
    const onChange = vi.fn()
    render(<DateFilter value="hoje" onChange={onChange} />)

    expect(screen.getByRole('button', { name: 'Hoje' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(screen.getByRole('button', { name: 'Fim de semana' }))

    expect(onChange).toHaveBeenCalledWith('fim-de-semana')
  })

  it('não marca nenhum atalho quando há um dia escolhido no calendário', () => {
    render(<DateFilter value="2026-12-19" onChange={vi.fn()} />)

    for (const label of ['Todas', 'Hoje', 'Fim de semana']) {
      expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'false')
    }
  })
})
