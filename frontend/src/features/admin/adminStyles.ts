import type { ButtonSize, ButtonVariant } from '@/components/ui/styles'

export type AdminStatusFilter = 'all' | 'aprovado' | 'em_revisao'

const adminButtonBase =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-bold transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none'

const adminButtonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white shadow-xs hover:bg-brand-hover',
  soft: 'bg-brand-light text-brand hover:bg-brand hover:text-white',
  outline:
    'border border-gray-200 bg-white text-gray-700 hover:border-brand/40 hover:bg-brand-light hover:text-brand',
}

const adminButtonSizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
}

const adminIconButtonSizes: Record<ButtonSize, string> = {
  sm: 'size-9',
  md: 'size-10',
  lg: 'size-11',
}

/** Botões do painel administrativo padronizados em `rounded-xl`. */
export function adminButtonClassName({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  iconOnly?: boolean
} = {}): string {
  const sizeClass = iconOnly ? adminIconButtonSizes[size] : adminButtonSizes[size]
  return `${adminButtonBase} ${adminButtonVariants[variant]} ${sizeClass}`
}

/** Campo compacto usado na barra de filtros das listas administrativas. */
export const adminFieldClassName =
  'h-9 w-full rounded-xl border border-gray-200/90 bg-gray-50/70 px-3 text-sm text-gray-800 outline-none transition-colors focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15'

/** Campo padrão dos formulários administrativos com fundo sutil e destaque ao focar. */
export const adminInputClassName =
  'h-10 w-full rounded-xl border border-gray-200/90 bg-gray-50/70 px-3 text-sm font-normal text-gray-900 outline-none transition-colors focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15'

export const adminTextareaClassName =
  'w-full rounded-xl border border-gray-200/90 bg-gray-50/70 p-3 text-sm font-normal text-gray-900 outline-none transition-colors focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15'
