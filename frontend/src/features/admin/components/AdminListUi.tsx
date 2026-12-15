import type { ReactNode, SelectHTMLAttributes } from 'react'
import { Check, ChevronDown, EyeOff, Pencil } from 'lucide-react'
import { Link } from 'react-router'

import {
  adminFieldClassName,
  adminInputClassName,
  type AdminStatusFilter,
} from '@/features/admin/adminStyles'

interface AdminSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  compact?: boolean
}

/** Select com seta customizada e sem aparência nativa colada na borda. */
export function AdminSelect({ compact = false, className = '', children, ...props }: AdminSelectProps) {
  const baseClass = compact ? adminFieldClassName : adminInputClassName
  return (
    <div className="relative">
      <select
        {...props}
        className={`${baseClass} appearance-none pr-8 ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-gray-400"
      />
    </div>
  )
}

interface StatusTabsProps {
  value: AdminStatusFilter
  counts: Record<AdminStatusFilter, number>
  onChange: (next: AdminStatusFilter) => void
}

const tabLabels: Record<AdminStatusFilter, string> = {
  all: 'Todos',
  aprovado: 'No ar',
  em_revisao: 'Em revisão',
}

/** Controle segmentado de status (Todos / No ar / Em revisão). */
export function StatusTabs({ value, counts, onChange }: StatusTabsProps) {
  return (
    <div className="inline-flex w-full rounded-xl bg-gray-100 p-1 sm:w-auto">
      {(Object.keys(tabLabels) as AdminStatusFilter[]).map((id) => {
        const active = value === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:flex-none ${
              active ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {tabLabels[id]}
            <span
              className={`rounded-full px-1.5 text-[10px] font-bold ${
                active
                  ? id === 'em_revisao'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-brand-light text-brand'
                  : 'bg-gray-200/80 text-gray-500'
              }`}
            >
              {counts[id]}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Indicador de status com ponto colorido. */
export function StatusLabel({ status }: { status: string }) {
  const live = status === 'aprovado'
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
        live ? 'text-emerald-700' : 'text-amber-700'
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${live ? 'bg-emerald-500' : 'bg-amber-500'}`}
      />
      {live ? 'No ar' : 'Em revisão'}
    </span>
  )
}

interface RowActionsProps {
  status: string
  editTo: string
  onToggleStatus: () => void
}

/** Ações da linha: aprovar (texto) ou tirar do ar (ícone) + editar. */
export function RowActions({ status, editTo, onToggleStatus }: RowActionsProps) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {status === 'aprovado' ? (
        <button
          type="button"
          onClick={onToggleStatus}
          aria-label="Mover p/ revisão"
          title="Tirar do ar (mover p/ revisão)"
          className="flex size-8 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-amber-50 hover:text-amber-600"
        >
          <EyeOff className="size-4" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onToggleStatus}
          className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-50 px-2.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
        >
          <Check className="size-3.5" aria-hidden="true" />
          Aprovar
        </button>
      )}
      <Link
        to={editTo}
        className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 transition-colors hover:border-brand/40 hover:bg-brand-light hover:text-brand"
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Editar
      </Link>
    </div>
  )
}

/** Moldura única da lista: barra de filtros no topo, linhas e paginação. */
export function AdminListFrame({
  toolbar,
  children,
}: {
  toolbar: ReactNode
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white shadow-xs">
      <div className="flex flex-col gap-3 border-b border-gray-100 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        {toolbar}
      </div>
      {children}
    </section>
  )
}

export function AdminListEmpty({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <p className="text-sm font-semibold text-gray-800">Nada por aqui com esses filtros</p>
      <p className="text-xs text-gray-500">Ajuste a busca ou limpe os filtros para ver tudo.</p>
      <button
        type="button"
        onClick={onClear}
        className="mt-2 text-xs font-bold text-brand hover:underline"
      >
        Limpar filtros
      </button>
    </div>
  )
}

/** Cabeçalho ancorado em cartão branco para evitar títulos soltos sobre o fundo. */
export function AdminPageHeader({
  title,
  subtitle,
  leading,
  actions,
}: {
  title: string
  subtitle?: string
  leading?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200/70 bg-white px-5 py-4 shadow-xs">
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
