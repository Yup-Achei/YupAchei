import { Calendar, MapPin, Search, SlidersHorizontal, Tag } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'

import { listCategories } from '@/features/categories/categories'
import { DatePicker } from '@/features/events/components/DatePicker'
import { EventCard } from '@/features/events/components/EventCard'
import { filterEvents, listEvents, type Event } from '@/features/events/events'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInfiniteList } from '@/hooks/useInfiniteList'

/** Eventos por página do feed (múltiplo de 6 para fechar as grades de 1, 2 e 3 colunas). */
const EVENTS_PAGE_SIZE = 6

const dateShortcuts = [
  { value: '', label: 'Todas' },
  { value: 'hoje', label: 'Hoje' },
  { value: 'fim-de-semana', label: 'Fim de semana' },
] as const

function chipClassName(active: boolean): string {
  return active
    ? 'inline-flex h-8 shrink-0 items-center rounded-full bg-brand px-3.5 text-xs font-bold text-white shadow-xs transition-colors'
    : 'inline-flex h-8 shrink-0 items-center rounded-full bg-gray-100/90 px-3.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-200/70 hover:text-gray-900'
}

function formatEventsCount(count: number): string {
  return `${count} ${count === 1 ? 'evento' : 'eventos'}`
}

interface FilterGroupProps {
  title: string
  icon: typeof Calendar
  children: ReactNode
}

function FilterGroup({ title, icon: Icon, children }: FilterGroupProps) {
  return (
    <fieldset className="flex flex-col gap-2.5 border-t border-gray-100 pt-4 first-of-type:border-t-0 first-of-type:pt-0">
      <legend className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-gray-900">
        <Icon className="size-4 text-brand" aria-hidden="true" />
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

interface EventsFeedProps {
  events: readonly Event[]
  hasActiveFilters: boolean
  onClearFilters: () => void
}

/** Grade paginada; recriada (via `key`) a cada mudança de filtro para voltar à 1ª página. */
function EventsFeed({ events, hasActiveFilters, onClearFilters }: EventsFeedProps) {
  const { visible, hasMore, sentinelRef } = useInfiniteList(events, EVENTS_PAGE_SIZE)

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-10 text-center">
        <p className="text-sm font-semibold text-gray-600">
          Nenhum evento encontrado para os filtros selecionados.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full bg-brand-light px-4 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white"
          >
            Limpar filtros
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
        {visible.map((event) => (
          <li key={event.id}>
            <EventCard event={event} />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div
          ref={sentinelRef}
          role="status"
          className="flex items-center justify-center gap-2 py-4 text-xs font-semibold text-gray-500 sm:text-sm"
        >
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-brand-light border-t-brand"
          />
          Carregando mais eventos...
        </div>
      )}
    </>
  )
}

export function EventsPage() {
  useDocumentTitle('Eventos')

  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtersPanelId = useId()

  const selectedCategories = searchParams.getAll('categoria')
  const data = searchParams.get('data') ?? ''
  const local = searchParams.get('local') ?? ''

  const categories = listCategories('evento')
  const upcoming = listEvents()
  const heroImage = (upcoming.find((event) => event.destaque) ?? upcoming[0])?.imagem
  const events = filterEvents({
    categorias: selectedCategories,
    date: data || undefined,
    local: local || undefined,
  })

  const activeFiltersCount =
    selectedCategories.length + (data ? 1 : 0) + (local.trim() ? 1 : 0)
  const hasActiveFilters = activeFiltersCount > 0

  function replaceParams(next: { categorias?: string[]; data?: string; local?: string }) {
    const params = new URLSearchParams()

    for (const categoria of next.categorias ?? selectedCategories) {
      params.append('categoria', categoria)
    }

    const nextData = next.data ?? data
    if (nextData) {
      params.set('data', nextData)
    }

    const nextLocal = next.local ?? local
    if (nextLocal) {
      params.set('local', nextLocal)
    }

    // Filtrar não troca de tela: mantém a rolagem e não empilha histórico a cada tecla.
    setSearchParams(params, { replace: true, preventScrollReset: true })
  }

  function toggleCategory(id: string) {
    replaceParams({
      categorias: selectedCategories.includes(id)
        ? selectedCategories.filter((item) => item !== id)
        : [...selectedCategories, id],
    })
  }

  function clearFilters() {
    setSearchParams({}, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Hero da agenda: imagem do evento em destaque com overlay para legibilidade */}
      <section className="relative flex min-h-[180px] flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-r from-[#1e1b4b] via-[#4c1d95] to-brand px-4 pt-16 pb-4 text-white shadow-lg sm:min-h-[220px] sm:px-6 sm:pb-6 md:min-h-[260px] md:px-8 lg:min-h-[300px] lg:px-10 lg:pb-8">
        {heroImage && (
          <img
            src={heroImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-[#1e1b4b]/55 to-[#4c1d95]/20"
        />

        <div className="relative z-10">
          <h1 className="text-xl leading-tight font-extrabold text-white sm:text-2xl md:text-3xl lg:text-4xl">
            Agenda Cultural: não perca o próximo rolê!
          </h1>
          <p className="mt-1 text-sm text-white/90 sm:text-base md:text-lg lg:mt-2">
            Shows, festivais e experiências imperdíveis em Porto Velho.
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* Filtros: coluna fixa no desktop; painel recolhível no mobile/tablet */}
        <aside aria-label="Filtros" className="lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls={filtersPanelId}
              onClick={() => setFiltersOpen((open) => !open)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-gray-200/80 bg-white px-4 text-sm font-semibold text-gray-700 shadow-2xs transition-colors hover:text-brand"
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filtros
              {hasActiveFilters && (
                <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] leading-none font-bold text-white">
                  {activeFiltersCount}
                </span>
              )}
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-brand transition-colors hover:text-brand-hover"
              >
                Limpar filtros
              </button>
            )}
          </div>

          <div
            id={filtersPanelId}
            className={`${filtersOpen ? 'flex' : 'hidden'} mt-3 flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs lg:mt-0 lg:flex lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          >
            <div className="hidden items-center justify-between lg:flex">
              <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-bold text-brand transition-colors hover:text-brand-hover"
                >
                  Limpar filtros
                </button>
              )}
            </div>

            <FilterGroup title="Data" icon={Calendar}>
              <div className="flex flex-wrap items-center gap-2">
                {dateShortcuts.map((shortcut) => (
                  <button
                    key={shortcut.label}
                    type="button"
                    aria-pressed={data === shortcut.value}
                    onClick={() => replaceParams({ data: shortcut.value })}
                    className={chipClassName(data === shortcut.value)}
                  >
                    {shortcut.label}
                  </button>
                ))}
                <DatePicker
                  value={data}
                  onChange={(nextDate) => replaceParams({ data: nextDate })}
                />
              </div>
            </FilterGroup>

            <FilterGroup title="Categorias" icon={Tag}>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-1">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-gray-700 transition-colors hover:text-gray-900"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category.id)}
                      onChange={() => toggleCategory(category.id)}
                      className="size-4 shrink-0 cursor-pointer rounded accent-brand"
                    />
                    {category.nome}
                  </label>
                ))}
              </div>
            </FilterGroup>

            <FilterGroup title="Localização" icon={MapPin}>
              <label className="flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 shadow-2xs focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                <Search className="size-4 shrink-0 text-gray-400" aria-hidden="true" />
                <span className="sr-only">Buscar por local ou bairro</span>
                <input
                  type="search"
                  value={local}
                  onChange={(changeEvent) => replaceParams({ local: changeEvent.target.value })}
                  placeholder="Local ou bairro"
                  maxLength={80}
                  className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
                />
              </label>
            </FilterGroup>
          </div>
        </aside>

        <section aria-labelledby="proximos-eventos" className="flex flex-col gap-3.5">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2
              id="proximos-eventos"
              className="text-base font-bold text-gray-900 sm:text-lg md:text-xl"
            >
              Próximos eventos em Porto Velho
            </h2>
            <span className="shrink-0 text-xs font-semibold text-gray-500 sm:text-sm">
              {formatEventsCount(events.length)}
            </span>
          </div>

          <EventsFeed
            key={searchParams.toString()}
            events={events}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        </section>
      </div>
    </div>
  )
}
