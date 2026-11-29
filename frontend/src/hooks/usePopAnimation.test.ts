import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { usePopAnimation } from '@/hooks/usePopAnimation'

describe('usePopAnimation', () => {
  it('liga a classe ao pular e desliga no fim da animação', () => {
    const { result } = renderHook(() => usePopAnimation())

    expect(result.current.popClassName).toBe('')

    act(() => result.current.pop())
    expect(result.current.popClassName).toBe('animate-pop')

    act(() => result.current.onAnimationEnd())
    expect(result.current.popClassName).toBe('')
  })
})
