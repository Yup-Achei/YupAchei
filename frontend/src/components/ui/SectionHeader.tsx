import type { ReactNode } from 'react'

import { sectionTitleClassName } from '@/components/ui/styles'

interface SectionHeaderProps {
  title: string
  /** Usado em `aria-labelledby` da seção. */
  id?: string
  /** Contagem em pílula ao lado do título. */
  badge?: number
  /** Conteúdo à direita: contador em texto ou link "Ver mais". */
  aside?: ReactNode
}

/** Cabeçalho das seções de lista: título à esquerda e, opcionalmente, algo à direita. */
export function SectionHeader({ title, id, badge, aside }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3 px-1">
      <div className="flex min-w-0 items-center gap-2">
        <h2 id={id} className={sectionTitleClassName}>
          {title}
        </h2>
        {badge !== undefined && (
          <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-bold text-brand">
            {badge}
          </span>
        )}
      </div>
      {aside}
    </div>
  )
}
