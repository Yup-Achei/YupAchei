import { ArrowLeft, ArrowRight, type LucideIcon } from 'lucide-react'

import { adminButtonClassName, adminInputClassName } from '@/features/admin/adminStyles'
import tagsJson from '@/mocks/tags.json'
import type { PriceRangeDto } from '@/types/api'

export interface AdminFormTab<T extends string> {
  id: T
  label: string
  icon: LucideIcon
}

export function AdminFormTabs<T extends string>({
  tabs,
  activeTab,
  onSelect,
  ariaLabel,
}: {
  tabs: readonly AdminFormTab<T>[]
  activeTab: T
  onSelect: (tab: T) => void
  ariaLabel: string
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1 rounded-xl border border-gray-200/70 bg-white p-1.5 shadow-xs"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = activeTab === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
              active
                ? 'bg-brand-light font-bold text-brand'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
            }`}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function AdminFormStepFooter<T extends string>({
  tabs,
  activeTab,
  onSelect,
}: {
  tabs: readonly AdminFormTab<T>[]
  activeTab: T
  onSelect: (tab: T) => void
}) {
  const index = tabs.findIndex((t) => t.id === activeTab)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-xs">
      <button
        type="button"
        disabled={index <= 0}
        onClick={() => onSelect(tabs[index - 1].id)}
        className={`${adminButtonClassName({ variant: 'outline', size: 'sm' })} disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        <span>Etapa anterior</span>
      </button>

      {index < tabs.length - 1 && (
        <button
          type="button"
          onClick={() => onSelect(tabs[index + 1].id)}
          className={adminButtonClassName({ variant: 'soft', size: 'sm' })}
        >
          <span>Próxima etapa</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export function AdminSlugField({
  prefix,
  slug,
  placeholder,
  editing,
  onStartEditing,
  onChange,
}: {
  prefix: string
  slug: string
  placeholder?: string
  editing: boolean
  onStartEditing: () => void
  onChange: (nextSlug: string) => void
}) {
  if (!editing) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <span>
          Link:{' '}
          <span className="font-mono text-gray-700">
            {prefix}
            {slug || '...'}
          </span>
        </span>
        <button
          type="button"
          onClick={onStartEditing}
          className="font-semibold text-brand hover:underline"
        >
          Alterar link
        </button>
      </div>
    )
  }

  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
      Endereço amigável (slug)
      <input
        type="text"
        value={slug}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${adminInputClassName} font-mono`}
      />
    </label>
  )
}

export function AdminTagSelector({
  selected,
  onToggle,
  hint,
}: {
  selected: readonly string[]
  onToggle: (tagId: string) => void
  hint?: string
}) {
  return (
    <div>
      {hint && <p className="mb-2 text-xs font-semibold text-gray-700">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {tagsJson.map((tag) => {
          const active = selected.includes(tag.id)
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onToggle(tag.id)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-brand text-white'
                  : 'border border-gray-200 bg-white text-gray-700 hover:border-brand/40'
              }`}
            >
              {tag.nome}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function AdminPriceRangeFields({
  value,
  freeLabel,
  showMaxAmount = true,
  onChange,
}: {
  value: PriceRangeDto
  freeLabel: string
  showMaxAmount?: boolean
  onChange: (next: PriceRangeDto) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
        <input
          type="checkbox"
          checked={value.isFree}
          onChange={(e) =>
            onChange({
              ...value,
              isFree: e.target.checked,
              minAmount: e.target.checked ? 0 : value.minAmount,
              maxAmount: e.target.checked ? 0 : value.maxAmount,
            })
          }
          className="size-4 accent-brand"
        />
        {freeLabel}
      </label>

      {!value.isFree && (
        <>
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Valor mínimo (R$)
            <input
              type="number"
              min={0}
              value={value.minAmount}
              onChange={(e) => {
                const amount = Number(e.target.value)
                onChange({
                  ...value,
                  minAmount: amount,
                  maxAmount: showMaxAmount ? value.maxAmount : amount,
                })
              }}
              className={adminInputClassName}
            />
          </label>

          {showMaxAmount && (
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Valor máximo (R$)
              <input
                type="number"
                min={0}
                value={value.maxAmount}
                onChange={(e) => onChange({ ...value, maxAmount: Number(e.target.value) })}
                className={adminInputClassName}
              />
            </label>
          )}
        </>
      )}
    </div>
  )
}
