import { ApiClientError } from '@/services/apiClient'
import { verifyAdminSession } from '@/services/adminCatalogService'

/**
 * Sessão administrativa validada no servidor via header `X-Admin-Key`
 * contra `Admin:ApiKey` na `YupAchei.API` (solução temporária até JWT/RBAC
 * da KAN-39 / KAN-40). Nenhuma chave secreta fica embutida no bundle JS.
 */

const SESSION_KEY_STORAGE = 'yupachei_admin_key'

let inMemoryKey: string | null = null

export function getAdminKey(): string | null {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY_STORAGE)
    if (stored && stored.trim().length > 0) {
      return stored
    }
  } catch {
    // Fallback para memória em ambientes sem sessionStorage
  }
  return inMemoryKey
}

export function setAdminSessionKey(key: string): void {
  const trimmed = key.trim()
  inMemoryKey = trimmed || null
  try {
    if (trimmed) {
      sessionStorage.setItem(SESSION_KEY_STORAGE, trimmed)
    } else {
      sessionStorage.removeItem(SESSION_KEY_STORAGE)
    }
  } catch {
    // Mantém em memória
  }
}

export function isAdminUnlocked(): boolean {
  return Boolean(getAdminKey())
}

export interface UnlockAdminResult {
  ok: boolean
  error?: string
}

export async function verifyAndUnlockAdmin(inputKey: string): Promise<UnlockAdminResult> {
  const trimmed = inputKey.trim()
  if (!trimmed) {
    return { ok: false, error: 'Informe a chave de acesso.' }
  }

  try {
    await verifyAdminSession(trimmed)
    setAdminSessionKey(trimmed)
    return { ok: true }
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 401) {
        return { ok: false, error: 'Chave de acesso incorreta. Tente novamente.' }
      }
      return { ok: false, error: error.message }
    }
    return {
      ok: false,
      error: 'Não foi possível conectar à API. Verifique se o backend (.NET 10) está em execução.',
    }
  }
}

export function lockAdmin(): void {
  inMemoryKey = null
  try {
    sessionStorage.removeItem(SESSION_KEY_STORAGE)
  } catch {
    // Ignora falha de storage
  }
}
