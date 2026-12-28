import { SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { buttonClassName, cardClassName, sectionTitleClassName } from '@/components/ui/styles'

const clearClassName = 'text-xs font-bold text-brand transition-colors hover:text-brand-hover'

interface FilterPanelProps {
  /** Quantos filtros estão ativos; com zero, some o contador e o "Limpar filtros". */
  activeCount: number
  onClear: () => void
  /** Começa aberto no celular (por exemplo, vindo do ícone de filtros da Home). */
  defaultOpen?: boolean
  children: ReactNode
}

/** Filtros das listagens: coluna fixa no desktop; painel recolhível no mobile/tablet. */
export function FilterPanel({
  activeCount,
  onClear,
  defaultOpen = false,
  children,
}: FilterPanelProps) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  const clearButton = activeCount > 0 && (
    <button type="button" onClick={onClear} className={clearClassName}>
      Limpar filtros
    </button>
  )

  return (
    <aside aria-label="Filtros" className="lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className={buttonClassName({ variant: 'outline', size: 'md' })}
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filtros
          {activeCount > 0 && (
            <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] leading-none font-bold text-white">
              {activeCount}
            </span>
          )}
        </button>
        {clearButton}
      </div>

      <div
        id={panelId}
        className={`${open ? 'flex animate-slide-down' : 'hidden'} ${cardClassName} mt-3 flex-col gap-4 p-4 lg:mt-0 lg:flex lg:border-0 lg:bg-transparent lg:p-0 lg:animate-none lg:shadow-none`}
      >
        <div className="hidden items-center justify-between lg:flex">
          <h2 className={sectionTitleClassName}>Filtros</h2>
          {clearButton}
        </div>
        {children}
      </div>
    </aside>
  )
}

interface FilterGroupProps {
  title: string
  icon: LucideIcon
  children: ReactNode
}

export function FilterGroup({ title, icon: Icon, children }: FilterGroupProps) {
  return (
    <fieldset className="flex flex-col gap-2.5 border-t border-gray-100 pt-4 first-of-type:border-t-0 first-of-type:pt-0">
      {/* Flutuar tira o legend de cima da borda do fieldset: a linha fica acima do grupo, inteira. */}
      <legend className="float-left flex w-full items-center gap-1.5 text-sm font-bold text-gray-900">
        <Icon className="size-4 text-brand" aria-hidden="true" />
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

interface FilterCheckboxProps {
  label: string
  checked: boolean
  onChange: () => void
}

export function FilterCheckbox({ label, checked, onChange }: FilterCheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-gray-700 transition-colors hover:text-gray-900">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 cursor-pointer rounded accent-brand"
      />
      {label}
    </label>
  )
}
