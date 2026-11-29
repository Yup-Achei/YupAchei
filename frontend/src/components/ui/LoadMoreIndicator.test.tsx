import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { LoadMoreIndicator } from '@/components/ui/LoadMoreIndicator'

describe('LoadMoreIndicator', () => {
  it('anuncia o carregamento e expõe o sentinela pelo ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(<LoadMoreIndicator ref={ref} label="Carregando mais eventos..." />)

    expect(screen.getByRole('status')).toHaveTextContent('Carregando mais eventos...')
    expect(ref.current).toBe(screen.getByRole('status'))
  })
})
