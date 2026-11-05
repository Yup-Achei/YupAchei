import { useEffect, useState } from 'react'

interface InfiniteList<T> {
  /** Itens já liberados para renderização. */
  visible: readonly T[]
  hasMore: boolean
  /** Passe como `ref` do elemento sentinela colocado logo após a lista. */
  sentinelRef: (node: HTMLElement | null) => void
}

/**
 * Paginação em formato de feed: libera mais itens conforme o usuário rola a página,
 * observando um elemento sentinela no fim da lista (IntersectionObserver).
 * Em ambientes sem IntersectionObserver, devolve a lista completa.
 */
export function useInfiniteList<T>(
  items: readonly T[],
  pageSize = 6,
): InfiniteList<T> {
  const [count, setCount] = useState(pageSize)
  const [sentinel, setSentinel] = useState<HTMLElement | null>(null)

  const supported = typeof IntersectionObserver !== 'undefined'
  const hasMore = supported && count < items.length

  useEffect(() => {
    if (!sentinel || !hasMore) {
      return
    }

    // Recriado a cada página: se o sentinela ainda estiver visível, carrega a próxima.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCount((current) => Math.min(current + pageSize, items.length))
        }
      },
      { rootMargin: '240px' },
    )

    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [sentinel, hasMore, count, pageSize, items.length])

  return {
    visible: supported ? items.slice(0, count) : items,
    hasMore,
    sentinelRef: setSentinel,
  }
}
