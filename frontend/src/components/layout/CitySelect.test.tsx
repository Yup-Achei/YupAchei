import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CitySelect } from '@/components/layout/CitySelect'

describe('CitySelect', () => {
  it('mostra a cidade atual e abre a lista de cidades', () => {
    render(<CitySelect />)

    const trigger = screen.getByRole('button', { name: /^Selecionar cidade/ })

    expect(trigger).toHaveTextContent('Porto Velho, RO')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('option', { name: 'Porto Velho, RO' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('fecha ao escolher uma cidade, com Escape e ao clicar fora', () => {
    render(<CitySelect />)

    const trigger = screen.getByRole('button', { name: /^Selecionar cidade/ })

    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('option', { name: 'Porto Velho, RO' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    fireEvent.click(trigger)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    fireEvent.click(trigger)
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
