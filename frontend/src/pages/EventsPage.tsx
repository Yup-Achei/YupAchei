import { Calendar, CalendarX, MapPin, Search, Tag } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { FilterCheckbox, FilterGroup, FilterPanel } from '@/components/filters/FilterPanel'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadMoreIndicator } from '@/components/ui/LoadMoreIndicator'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { cardGridClassName, pageClassName } from '@/components/ui/styles'
import { listCategories } from '@/features/categories/categories'
import { DateFilter } from '@/features/events/components/DateFilter'
import { EventCard } from '@/features/events/components/EventCard'
import { filterEvents, type Event } from '@/features/events/events'
import type { Place } from '@/features/places/places'
import { useEvents, usePlaces } from '@/hooks/useCatalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInfiniteList } from '@/hooks/useInfiniteList'

/** Eventos por página do feed (múltiplo de 6 para fechar as grades de 1, 2 e 3 colunas). */
const EVENTS_PAGE_SIZE = 6

function formatEventsCount(count: number): string {
  return `${count} ${count === 1 ? 'evento' : 'eventos'}`
}

interface EventsFeedProps {
  events: readonly Event[]
  places: readonly Place[]
  hasActiveFilters: boolean
  onClearFilters: () => void
}

/** Grade paginada; recriada (via `key`) a cada mudança de filtro para voltar à 1ª página. */
function EventsFeed({ events, places, hasActiveFilters, onClearFilters }: EventsFeedProps) {
  const { visible, hasMore, sentinelRef } = useInfiniteList(events, EVENTS_PAGE_SIZE)

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarX}
        title="Nenhum evento encontrado"
        message="Tente outra data, categoria ou local."
        actions={
          hasActiveFilters
            ? [{ label: 'Limpar filtros', onClick: onClearFilters, variant: 'soft' }]
            : []
        }
      />
    )
  }

  return (
    <>
      <ul className={`${cardGridClassName} lg:grid-cols-2 xl:grid-cols-3`}>
        {visible.map((event) => (
          <li key={event.id}>
            <EventCard event={event} places={places} />
          </li>
        ))}
      </ul>

      {hasMore && <LoadMoreIndicator ref={sentinelRef} label="Carregando mais eventos..." />}
    </>
  )
}

export function EventsPage() {
  useDocumentTitle('Eventos')

  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategories = searchParams.getAll('categoria')
  const data = searchParams.get('data') ?? ''
  const local = searchParams.get('local') ?? ''

  const categories = listCategories('evento')
  const upcoming = useEvents()
  const places = usePlaces()
  const heroImage = (upcoming.find((event) => event.destaque) ?? upcoming[0])?.imagem
  const events = filterEvents(
    {
      categorias: selectedCategories,
      date: data || undefined,
      local: local || undefined,
    },
    undefined,
    upcoming,
    places,
  )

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
    <div className={pageClassName}>
      <PageHero
        title="Agenda Cultural: não perca o próximo rolê!"
        subtitle="Shows, festivais e experiências imperdíveis em Porto Velho."
        image={heroImage}
        tone="brand"
      />

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <FilterPanel activeCount={activeFiltersCount} onClear={clearFilters}>
            <FilterGroup title="Data" icon={Calendar}>
              <DateFilter value={data} onChange={(nextData) => replaceParams({ data: nextData })} />
            </FilterGroup>

            <FilterGroup title="Categorias" icon={Tag}>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-1">
                {categories.map((category) => (
                  <FilterCheckbox
                    key={category.id}
                    label={category.nome}
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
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
        </FilterPanel>

        <section aria-labelledby="proximos-eventos" className="flex flex-col gap-3.5">
          <SectionHeader
            id="proximos-eventos"
            title="Próximos eventos em Porto Velho"
            aside={
              <span className="shrink-0 text-xs font-semibold text-gray-500 sm:text-sm">
                {formatEventsCount(events.length)}
              </span>
            }
          />

          <EventsFeed
            key={searchParams.toString()}
            events={events}
            places={places}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        </section>
      </div>
    </div>
  )
}
