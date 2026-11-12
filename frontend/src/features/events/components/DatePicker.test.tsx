import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DatePicker } from '@/features/events/components/DatePicker'

describe('DatePicker', () => {
  it('abre o calendário, seleciona um dia e fecha ao escolher ou pressionar Escape', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))

    try {
      const onChange = vi.fn()
      render(<DatePicker value="" onChange={onChange} />)

      const trigger = screen.getByRole('button', { name: 'Data' })
      expect(trigger).toHaveTextContent('Escolher data')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')

      fireEvent.click(trigger)

      expect(trigger).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByText('outubro de 2026')).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: '24/10/2026' }))

      expect(onChange).toHaveBeenCalledWith('2026-10-24')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')

      fireEvent.click(trigger)
      expect(screen.getByText('outubro de 2026')).toBeInTheDocument()

      fireEvent.keyDown(document, { key: 'Escape' })
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
    } finally {
      vi.useRealTimers()
    }
  })

  it('mostra a data formatada quando selecionada, navega meses e permite limpar', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))

    try {
      const onChange = vi.fn()
      render(<DatePicker value="2026-11-14" onChange={onChange} />)

      const trigger = screen.getByRole('button', { name: 'Data' })
      expect(trigger).toHaveTextContent('14/11/2026')

      fireEvent.click(trigger)
      expect(screen.getByText('novembro de 2026')).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Mês anterior' }))
      expect(screen.getByText('outubro de 2026')).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Limpar' }))
      expect(onChange).toHaveBeenCalledWith('')
    } finally {
      vi.useRealTimers()
    }
  })
})
