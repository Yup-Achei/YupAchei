import { useCallback, useSyncExternalStore } from 'react'

/**
 * Diz se a media query casa agora e atualiza quando a janela muda.
 * Sem `matchMedia` (jsdom, por exemplo) responde `false`: vale o layout de celular.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia?.(query)
      media?.addEventListener('change', onChange)

      return () => media?.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query).matches ?? false,
  )
}
