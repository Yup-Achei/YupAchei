import type { Ref } from 'react'

interface LoadMoreIndicatorProps {
  /** Texto lido e exibido, por exemplo "Carregando mais eventos...". */
  label: string
  /** Sentinela do `useInfiniteList`: ao entrar na tela, libera a próxima página. */
  ref?: Ref<HTMLDivElement>
}

/** Indicador do fim do feed enquanto há mais itens a carregar. */
export function LoadMoreIndicator({ label, ref }: LoadMoreIndicatorProps) {
  return (
    <div
      ref={ref}
      role="status"
      className="flex items-center justify-center gap-2 py-4 text-xs font-semibold text-gray-500 sm:text-sm"
    >
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-brand-light border-t-brand"
      />
      {label}
    </div>
  )
}
