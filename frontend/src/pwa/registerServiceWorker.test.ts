import { describe, expect, it, vi } from 'vitest'

import { registerServiceWorker } from '@/pwa/registerServiceWorker'

describe('service worker', () => {
  it('registra o worker em produção', () => {
    const register = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { serviceWorker: { register } })

    registerServiceWorker(true)

    expect(register).toHaveBeenCalledWith('/sw.js')
  })

  it('não registra o worker fora de produção', () => {
    const register = vi.fn()
    vi.stubGlobal('navigator', { serviceWorker: { register } })

    registerServiceWorker(false)

    expect(register).not.toHaveBeenCalled()
  })

  it('ignora o ambiente sem service worker', () => {
    vi.stubGlobal('navigator', {})

    expect(() => registerServiceWorker(true)).not.toThrow()
  })
})
