import { beforeEach, describe, expect, it } from 'vitest'

import {
  getExpectedAdminKey,
  isAdminUnlocked,
  lockAdmin,
  unlockAdmin,
} from '@/features/admin/adminAuth'

describe('adminAuth', () => {
  beforeEach(() => {
    lockAdmin()
  })

  it('inicia bloqueado e recusa chave inválida', () => {
    expect(isAdminUnlocked()).toBe(false)
    expect(unlockAdmin('chave-errada')).toBe(false)
    expect(isAdminUnlocked()).toBe(false)
  })

  it('desbloqueia com a chave esperada e bloqueia ao sair', () => {
    const key = getExpectedAdminKey()
    expect(unlockAdmin(key)).toBe(true)
    expect(isAdminUnlocked()).toBe(true)

    lockAdmin()
    expect(isAdminUnlocked()).toBe(false)
  })
})
