import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import { buttonClassName, panelClassName, type ButtonVariant } from '@/components/ui/styles'

export interface EmptyStateAction {
  label: string
  /** Com `to` vira link; sem, botão com `onClick`. */
  to?: string
  onClick?: () => void
  variant?: ButtonVariant
}

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  message?: string
  actions?: readonly EmptyStateAction[]
  /** `dashed` para lista vazia; `solid` para conteúdo inexistente (tela inteira). */
  tone?: 'dashed' | 'solid'
  /** `h1` quando o aviso é o conteúdo principal da tela. */
  headingLevel?: 'h1' | 'h2'
}

const toneClassName = {
  dashed: 'rounded-3xl border border-dashed border-gray-200 bg-white',
  solid: panelClassName,
} as const

/** Aviso de lista vazia ou conteúdo não encontrado, com caminhos para seguir. */
export function EmptyState({
  icon: Icon,
  title,
  message,
  actions = [],
  tone = 'dashed',
  headingLevel: Heading = 'h2',
}: EmptyStateProps) {
  return (
    <section
      className={`flex flex-col items-center gap-3 px-6 py-12 text-center ${toneClassName[tone]}`}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <Heading className="text-base font-bold text-gray-900 sm:text-lg">{title}</Heading>
      {message && <p className="max-w-xs text-sm text-gray-500">{message}</p>}
      {actions.length > 0 && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {actions.map(({ label, to, onClick, variant = 'primary' }) => {
            const className = buttonClassName({ variant, size: 'md' })
            return to ? (
              <Link key={label} to={to} className={className}>
                {label}
              </Link>
            ) : (
              <button key={label} type="button" onClick={onClick} className={className}>
                {label}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
