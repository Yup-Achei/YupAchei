/**
 * Trava de acesso provisória para o módulo administrativo (/admin).
 *
 * Solução temporária documentada na KAN-74 até a implementação da autenticação
 * oficial do projeto (KAN-39 / KAN-40). Valida a chave informada contra
 * `VITE_ADMIN_KEY` (com fallback local `yup-admin-dev` apenas quando a variável
 * de ambiente não estiver definida).
 */

const SESSION_KEY = 'yupachei_admin_unlocked'
const DEFAULT_DEV_KEY = 'yup-admin-dev'

export function getExpectedAdminKey(): string {
  const configured = import.meta.env.VITE_ADMIN_KEY
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim()
  }
  return DEFAULT_DEV_KEY
}

export function isAdminUnlocked(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === 'true'
  } catch {
    return false
  }
}

export function unlockAdmin(inputKey: string): boolean {
  const expected = getExpectedAdminKey()
  if (inputKey.trim() !== expected) {
    return false
  }
  try {
    sessionStorage.setItem(SESSION_KEY, 'true')
  } catch {
    // Em ambientes sem sessionStorage, mantém desbloqueio em memória na sessão atual.
  }
  return true
}

export function lockAdmin(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // Ignora falha de storage
  }
}
