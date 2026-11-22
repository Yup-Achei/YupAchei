import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

/** Classes de grade no desktop (md+). Strings literais para o Tailwind detectar. */
const desktopColumns = {
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
} as const

interface HorizontalScrollSectionProps {
  title: string
  linkTo: string
  linkLabel?: string
  /** Colunas da grade a partir de md. Padrão: 4 colunas. */
  columns?: keyof typeof desktopColumns
  children: ReactNode
}

/**
 * Seção temática da home: scroll horizontal no mobile e grade no desktop.
 * Cada filho direto vira um item da lista (envolva em `HorizontalScrollItem`).
 */
export function HorizontalScrollSection({
  title,
  linkTo,
  linkLabel = 'Ver mais',
  columns = 4,
  children,
}: HorizontalScrollSectionProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold text-gray-900 sm:text-lg md:text-xl">
          {title}
        </h2>
        <Link
          to={linkTo}
          className="flex items-center gap-0.5 text-xs font-semibold text-gray-500 transition-colors hover:text-brand sm:text-sm"
          aria-label={`${linkLabel}: ${title}`}
        >
          <span>{linkLabel}</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ul
        className={`scroll-brand flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth overscroll-x-contain pt-1 pb-4 [-webkit-overflow-scrolling:touch] sm:gap-4 md:grid md:snap-none md:gap-5 md:overflow-visible md:pb-0 lg:gap-6 ${desktopColumns[columns]}`}
      >
        {children}
      </ul>
    </section>
  )
}

interface HorizontalScrollItemProps {
  /** Chip opcional sobreposto no canto superior do card. */
  badge?: string
  children: ReactNode
}

export function HorizontalScrollItem({ badge, children }: HorizontalScrollItemProps) {
  return (
    <li className="relative w-[70%] max-w-[280px] shrink-0 snap-start min-[480px]:w-[45%] md:w-auto md:max-w-none md:shrink">
      {children}
      {badge ? (
        <span className="pointer-events-none absolute top-10 left-2.5 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
          {badge}
        </span>
      ) : null}
    </li>
  )
}
