export interface ContentTypeTab<T extends string> {
  value: T
  label: string
  count: number
}

interface ContentTypeTabsProps<T extends string> {
  tabs: readonly ContentTypeTab<T>[]
  active: T
  onChange: (value: T) => void
  /** Nome acessível do grupo. */
  label?: string
}

/** Abas com contador e linha inferior (Todos / Locais / Eventos). */
export function ContentTypeTabs<T extends string>({
  tabs,
  active,
  onChange,
  label = 'Tipo de conteúdo',
}: ContentTypeTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-6 border-b border-gray-200/80">
      {tabs.map((tab) => {
        const isSelected = active === tab.value

        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(tab.value)}
            className={`-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs transition-colors ${
              isSelected
                ? 'border-brand font-bold text-brand'
                : 'border-transparent font-semibold text-gray-500 hover:text-gray-800'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                isSelected ? 'bg-brand-light text-brand' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {tab.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
