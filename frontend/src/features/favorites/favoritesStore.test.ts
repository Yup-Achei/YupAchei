import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  FAVORITES_STORAGE_KEY,
  getFavorites,
  isFavorite,
  subscribeFavorites,
  toggleFavorite,
} from '@/features/favorites/favoritesStore'

const first = new Date('2026-12-16T10:00:00Z')
const second = new Date('2026-12-16T11:00:00Z')

function storeRaw(value: string) {
  window.localStorage.setItem(FAVORITES_STORAGE_KEY, value)
}

describe('favoritesStore', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('começa vazio e devolve a mesma referência enquanto nada muda', () => {
    expect(getFavorites()).toEqual([])
    expect(getFavorites()).toBe(getFavorites())
  })

  it('salva no topo, persiste no localStorage e remove', () => {
    toggleFavorite('local', 'loc-001', first)
    toggleFavorite('evento', 'evt-002', second)

    expect(getFavorites()).toEqual([
      { tipo: 'evento', id: 'evt-002', salvoEm: second.toISOString() },
      { tipo: 'local', id: 'loc-001', salvoEm: first.toISOString() },
    ])
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]')).toHaveLength(2)
    expect(isFavorite('local', 'loc-001')).toBe(true)
    // Mesmo id com outro tipo é outro favorito.
    expect(isFavorite('evento', 'loc-001')).toBe(false)

    toggleFavorite('local', 'loc-001')

    expect(isFavorite('local', 'loc-001')).toBe(false)
    expect(getFavorites()).toHaveLength(1)
  })

  it('lê o que outra sessão deixou gravado', () => {
    storeRaw(JSON.stringify([{ tipo: 'local', id: 'loc-003', salvoEm: first.toISOString() }]))

    expect(isFavorite('local', 'loc-003')).toBe(true)
  })

  it.each([
    ['JSON inválido', '{quebrado'],
    ['formato que não é lista', '{"tipo":"local"}'],
  ])('ignora conteúdo corrompido (%s)', (_caso, raw) => {
    storeRaw(raw)

    expect(getFavorites()).toEqual([])
  })

  it('descarta itens mal formados e mantém os válidos', () => {
    storeRaw(
      JSON.stringify([
        null,
        'texto',
        { tipo: 'outro', id: 'x', salvoEm: 'y' },
        { tipo: 'local', id: 1, salvoEm: 'y' },
        { tipo: 'evento', id: 'evt-002', salvoEm: 1 },
        { tipo: 'local', id: 'loc-001', salvoEm: first.toISOString() },
      ]),
    )

    expect(getFavorites()).toEqual([
      { tipo: 'local', id: 'loc-001', salvoEm: first.toISOString() },
    ])
  })

  it('continua funcionando na sessão quando o navegador recusa gravar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })
    const listener = vi.fn()
    const unsubscribe = subscribeFavorites(listener)

    toggleFavorite('local', 'loc-001', first)

    expect(isFavorite('local', 'loc-001')).toBe(true)
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('trata como vazio quando o navegador bloqueia a leitura', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('bloqueado', 'SecurityError')
    })

    expect(getFavorites()).toEqual([])
  })

  it('avisa quando outra aba muda os favoritos ou limpa tudo', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeFavorites(listener)

    window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_STORAGE_KEY }))
    window.dispatchEvent(new StorageEvent('storage', { key: null }))
    window.dispatchEvent(new StorageEvent('storage', { key: 'outra-chave' }))

    expect(listener).toHaveBeenCalledTimes(2)

    unsubscribe()
    window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_STORAGE_KEY }))

    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('só deixa de ouvir outras abas quando o último inscrito sai', () => {
    const a = vi.fn()
    const b = vi.fn()
    const unsubscribeA = subscribeFavorites(a)
    const unsubscribeB = subscribeFavorites(b)

    unsubscribeA()
    window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_STORAGE_KEY }))

    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(1)
    unsubscribeB()
  })
})
