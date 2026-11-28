/**
 * Favoritos do usuário.
 *
 * PROVISÓRIO (KAN-63): enquanto não existe a API (KAN-33), a lista fica no `localStorage`
 * deste navegador. Não acompanha o usuário entre aparelhos e some se os dados do navegador
 * forem limpos. Todo acesso ao armazenamento passa por este módulo: a troca pela API mexe só aqui.
 */

export type FavoriteType = 'local' | 'evento'

export interface FavoriteEntry {
  tipo: FavoriteType
  id: string
  /** ISO 8601; a lista fica do mais recente para o mais antigo. */
  salvoEm: string
}

/** Versão na chave: se o formato mudar, a leitura antiga é ignorada em vez de quebrar. */
export const FAVORITES_STORAGE_KEY = 'yupachei:favoritos:v1'

const EMPTY: readonly FavoriteEntry[] = []
const listeners = new Set<() => void>()

/** Usado quando o navegador recusa gravar (modo privado, cota cheia): vale só nesta sessão. */
let memoryFallback: readonly FavoriteEntry[] | null = null
let lastRaw: string | null | undefined
let lastEntries: readonly FavoriteEntry[] = EMPTY

function isEntry(value: unknown): value is FavoriteEntry {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const entry = value as Record<string, unknown>
  return (
    (entry.tipo === 'local' || entry.tipo === 'evento') &&
    typeof entry.id === 'string' &&
    typeof entry.salvoEm === 'string'
  )
}

function parse(raw: string | null): readonly FavoriteEntry[] {
  if (!raw) {
    return EMPTY
  }

  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? data.filter(isEntry) : EMPTY
  } catch {
    // Conteúdo corrompido não pode derrubar a tela: começa do zero.
    return EMPTY
  }
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(FAVORITES_STORAGE_KEY)
  } catch {
    return null
  }
}

function notify() {
  for (const listener of listeners) {
    listener()
  }
}

function write(entries: readonly FavoriteEntry[]) {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(entries))
    memoryFallback = null
  } catch {
    memoryFallback = entries
  }

  notify()
}

/** Lista atual. Devolve a mesma referência enquanto nada mudar (exigência do `useSyncExternalStore`). */
export function getFavorites(): readonly FavoriteEntry[] {
  if (memoryFallback) {
    return memoryFallback
  }

  const raw = readRaw()
  if (raw !== lastRaw) {
    lastRaw = raw
    lastEntries = parse(raw)
  }

  return lastEntries
}

export function isFavorite(tipo: FavoriteType, id: string): boolean {
  return getFavorites().some((entry) => entry.tipo === tipo && entry.id === id)
}

/** Salva ou remove; o recém-salvo vai para o topo da lista. */
export function toggleFavorite(tipo: FavoriteType, id: string, now = new Date()) {
  const current = getFavorites()

  write(
    isFavorite(tipo, id)
      ? current.filter((entry) => !(entry.tipo === tipo && entry.id === id))
      : [{ tipo, id, salvoEm: now.toISOString() }, ...current],
  )
}

function handleStorage(event: StorageEvent) {
  // Outra aba mexeu nos favoritos (ou limpou tudo: key null).
  if (event.key === null || event.key === FAVORITES_STORAGE_KEY) {
    notify()
  }
}

export function subscribeFavorites(listener: () => void): () => void {
  if (listeners.size === 0) {
    window.addEventListener('storage', handleStorage)
  }
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('storage', handleStorage)
    }
  }
}

/** Só para testes: esquece a cópia em memória e a última leitura. */
export function resetFavoritesStore() {
  memoryFallback = null
  lastRaw = undefined
  lastEntries = EMPTY
}
