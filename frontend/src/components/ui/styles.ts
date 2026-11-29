/**
 * Classes compartilhadas da interface (KAN-64). Funções e constantes em vez de componentes
 * para servir igualmente a `<button>`, `<a>` e `<Link>`.
 */

export type ButtonVariant = 'primary' | 'soft' | 'outline'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonClassOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Botão redondo só com ícone (exige `aria-label`). */
  iconOnly?: boolean
}

const buttonBase =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-bold transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none'

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white shadow-xs hover:bg-brand-hover',
  soft: 'bg-brand-light text-brand hover:bg-brand hover:text-white',
  outline:
    'border border-gray-200 bg-white text-gray-700 hover:border-brand/40 hover:bg-brand-light hover:text-brand',
}

/** Alturas fixas: sm 32px, md 40px, lg 44px. */
const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-xs',
  md: 'h-10 px-4.5 text-sm',
  lg: 'h-11 px-6 text-sm',
}

/** Só ícone: sm 32px, md 36px, lg 44px. */
const iconButtonSizes: Record<ButtonSize, string> = {
  sm: 'size-8',
  md: 'size-9',
  lg: 'size-11',
}

export function buttonClassName({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
}: ButtonClassOptions = {}): string {
  const sizeClass = iconOnly ? iconButtonSizes[size] : buttonSizes[size]
  return `${buttonBase} ${buttonVariants[variant]} ${sizeClass}`
}

/** Pilha vertical das telas de lista: 24px entre seções no celular, 32px a partir do sm (KAN-66). */
export const pageClassName = 'flex flex-col gap-6 sm:gap-8'

/**
 * Grade de cards: 1 coluna, 2 a partir de 480px e 3 no tablet; espaço de 14 → 16 → 20px.
 * Telas com mais colunas acrescentam só as delas (ex.: `lg:grid-cols-4`).
 */
export const cardGridClassName =
  'grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 md:grid-cols-3 md:gap-5'

/** Título de seção (h2): 16px no celular, 18px a partir do sm. */
export const sectionTitleClassName = 'text-base font-bold text-gray-900 sm:text-lg'

/** Superfície branca dos cards de lista (lugar, evento, categoria). */
export const cardClassName = 'rounded-2xl border border-gray-100 bg-white shadow-xs'

/** Card de lista clicável (lugar, evento): sobe levemente e ganha sombra no hover. */
export const listCardClassName = `group flex flex-col overflow-hidden ${cardClassName} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`

/** Superfície maior: blocos de conteúdo das telas de detalhe e avisos. */
export const panelClassName = 'rounded-3xl border border-gray-100 bg-white shadow-xs'
