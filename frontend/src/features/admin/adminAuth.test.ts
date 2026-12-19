import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getAdminKey,
  isAdminUnlocked,
  lockAdmin,
  verifyAndUnlockAdmin,
} from '@/features/admin/adminAuth'
import { ApiClientError } from '@/services/apiClient'
import * as adminCatalogService from '@/services/adminCatalogService'

describe('adminAuth', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    lockAdmin()
  })

  it('inicia bloqueado e recusa chave inválida validada pelo servidor', async () => {
    vi.spyOn(adminCatalogService, 'verifyAdminSession').mockRejectedValueOnce(
      new ApiClientError('Chave inválida', 401),
    )

    expect(isAdminUnlocked()).toBe(false)
    const result = await verifyAndUnlockAdmin('chave-errada')
    expect(result.ok).toBe(false)
    expect(result.error).toContain('Chave de acesso incorreta')
    expect(isAdminUnlocked()).toBe(false)
  })

  it('desbloqueia quando a API valida a chave e limpa ao sair', async () => {
    vi.spyOn(adminCatalogService, 'verifyAdminSession').mockResolvedValueOnce(undefined)

    const result = await verifyAndUnlockAdmin('chave-valida')
    expect(result.ok).toBe(true)
    expect(isAdminUnlocked()).toBe(true)
    expect(getAdminKey()).toBe('chave-valida')

    lockAdmin()
    expect(isAdminUnlocked()).toBe(false)
    expect(getAdminKey()).toBeNull()
  })
})
