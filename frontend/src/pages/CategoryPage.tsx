import { Calendar, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { createElement, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import {
  findCategory,
  listCategories,
  type Category,
} from '@/features/categories/categories'
import {
  getCategoryIcon,
  getCategoryStyle,
} from '@/features/categories/categoryIcons'
import { DatePicker } from '@/features/events/components/DatePicker'
import { EventCard } from '@/features/events/components/EventCard'
import {
  listEventNeighborhoods,
  listEventsByCategory,
  type Event,
} from '@/features/events/events'
import { PlaceCard } from '@/features/places/components/PlaceCard'
import {
  listNeighborhoods,
  listPlacesByCategory,
  type Place,
} from '@/features/places/places'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInfiniteList } from '@/hooks/useInfiniteList'

const PLACES_PAGE_SIZE = 6

type ContentFilter = 'todos' | 'locais' | 'eventos'

const dateShortcuts = [
  { value: '', label: 'Todas' },
  { value: 'hoje', label: 'Hoje' },
  { value: 'fim-de-semana', label: 'Fim de semana' },
] as const

function formatCategorySummary(
  placesCount: number,
  eventsCount: number,
  bairro: string,
): string {
  const parts: string[] = []

  if (placesCount > 0) {
    parts.push(`${placesCount} ${placesCount === 1 ? 'local' : 'locais'}`)
  }

  if (eventsCount > 0) {
    parts.push(`${eventsCount} ${eventsCount === 1 ? 'evento' : 'eventos'}`)
  }

  if (parts.length === 0) {
    return 'Nenhum local ou evento encontrado'
  }

  const location = bairro ? `em ${bairro}` : 'em Porto Velho'
  return `${parts.join(' e ')} ${location}`
}

function chipClassName(active: boolean): string {
  return active
    ? 'inline-flex h-8 shrink-0 items-center rounded-full bg-brand px-3.5 text-xs font-bold text-white shadow-xs transition-colors'
    : 'inline-flex h-8 shrink-0 items-center rounded-full bg-gray-100/90 px-3.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-200/70 hover:text-gray-900'
}

interface CategoryStripProps {
  categories: readonly Category[]
  activeId: string
}

function CategoryStrip({ categories, activeId }: CategoryStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  useEffect(() => {
    const element = scrollRef.current
    if (!element) {
      return
    }

    function updateEdges() {
      if (!element) {
        return
      }
      const { scrollLeft, scrollWidth, clientWidth } = element
      setCanScrollLeft(scrollLeft > 4)
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4)
    }

    updateEdges()
    element.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)

    return () => {
      element.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [categories.length])

  function scrollByDirection(direction: -1 | 1) {
    scrollRef.current?.scrollBy({ left: direction * 240, behavior: 'smooth' })
  }

  return (
    <nav aria-label="Categorias" className="relative">
      <div
        ref={scrollRef}
        className="scrollbar-none flex gap-2 overflow-x-auto py-0.5 pr-6"
      >
        {categories.map((item) => {
          const Icon = getCategoryIcon(item.id)
          const style = getCategoryStyle(item.id)
          const isCurrent = item.id === activeId

          return (
            <Link
              key={item.id}
              to={`/categoria/${item.id}`}
              aria-current={isCurrent ? 'page' : undefined}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full pr-3 pl-1.5 text-xs transition-all ${
                isCurrent
                  ? 'bg-brand font-bold text-white shadow-xs'
                  : 'bg-white font-semibold text-gray-700 shadow-2xs ring-1 ring-gray-200/70 hover:text-brand hover:ring-brand/30'
              }`}
            >
              <span
                className={`flex size-5 items-center justify-center rounded-full ${
                  isCurrent
                    ? 'bg-white/20 text-white'
                    : `${style.bg} ${style.text}`
                }`}
              >
                <Icon className="size-3" aria-hidden="true" />
              </span>
              <span>{item.nome}</span>
            </Link>
          )
        })}
      </div>

      {canScrollLeft && (
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden items-center bg-linear-to-r from-[#fcfcfd] via-[#fcfcfd]/80 to-transparent pr-4 sm:flex">
          <button
            type="button"
            aria-label="Rolar categorias para a esquerda"
            onClick={() => scrollByDirection(-1)}
            className="pointer-events-auto flex size-7 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm ring-1 ring-gray-200/80 transition-colors hover:text-brand"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {canScrollRight && (
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden items-center bg-linear-to-l from-[#fcfcfd] via-[#fcfcfd]/80 to-transparent pl-4 sm:flex">
          <button
            type="button"
            aria-label="Rolar categorias para a direita"
            onClick={() => scrollByDirection(1)}
            className="pointer-events-auto flex size-7 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm ring-1 ring-gray-200/80 transition-colors hover:text-brand"
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  )
}

interface PlacesSectionProps {
  places: readonly Place[]
  showHeading: boolean
}

function PlacesSection({ places, showHeading }: PlacesSectionProps) {
  const { visible, hasMore, sentinelRef } = useInfiniteList(
    places,
    PLACES_PAGE_SIZE,
  )

  return (
    <section className="flex flex-col gap-3.5">
      {showHeading && (
        <div className="flex items-center gap-2 px-0.5">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg">
            Locais
          </h2>
          <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-bold text-brand">
            {places.length}
          </span>
        </div>
      )}

      {places.length === 0 ? (
        <p className="px-0.5 text-sm text-gray-500">
          Nenhum local encontrado para este bairro.
        </p>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 md:grid-cols-3">
            {visible.map((place) => (
              <li key={place.id}>
                <PlaceCard place={place} />
              </li>
            ))}
          </ul>

          {hasMore && (
            <div
              ref={sentinelRef}
              role="status"
              className="flex items-center justify-center gap-2 py-4 text-xs font-semibold text-gray-400"
            >
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-brand-light border-t-brand"
              />
              Carregando mais locais...
            </div>
          )}
        </>
      )}
    </section>
  )
}

interface EventsSectionProps {
  events: readonly Event[]
  showHeading: boolean
}

function EventsSection({ events, showHeading }: EventsSectionProps) {
  return (
    <section className="flex flex-col gap-3.5">
      {showHeading && (
        <div className="flex items-center gap-2 px-0.5">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg">
            Eventos
          </h2>
          <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-bold text-brand">
            {events.length}
          </span>
        </div>
      )}

      {events.length === 0 ? (
        <p className="px-0.5 text-sm text-gray-500">
          Nenhum evento encontrado para os filtros selecionados.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 md:grid-cols-3">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function CategoryPage() {
  const { slug = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const bairro = searchParams.get('bairro') ?? ''
  const data = searchParams.get('data') ?? ''
  const rawTipo = searchParams.get('tipo')
  const activeTipo: ContentFilter =
    rawTipo === 'locais' || rawTipo === 'eventos' ? rawTipo : 'todos'
  const category = findCategory(slug)

  useDocumentTitle(category?.nome ?? 'Categoria não encontrada')

  if (!category) {
    return (
      <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-100 bg-white px-6 py-12 text-center shadow-xs">
        <h1 className="text-xl font-extrabold text-gray-900">
          Categoria não encontrada
        </h1>
        <p className="text-sm text-gray-500">
          Escolha uma das categorias disponíveis na página inicial.
        </p>
        <Link
          to="/"
          className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-hover"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Voltar para o início
        </Link>
      </section>
    )
  }

  function replaceParams(next: {
    bairro?: string
    data?: string
    tipo?: ContentFilter
  }) {
    const params: Record<string, string> = {}
    const nextBairro = next.bairro ?? bairro
    const nextData = next.data ?? data
    const nextTipo = next.tipo ?? activeTipo

    if (nextBairro) {
      params.bairro = nextBairro
    }

    if (nextData) {
      params.data = nextData
    }

    if (nextTipo !== 'todos') {
      params.tipo = nextTipo
    }

    // Filtrar não troca de tela: mantém a rolagem onde está.
    setSearchParams(params, { preventScrollReset: true })
  }

  function clearAllFilters() {
    setSearchParams({}, { preventScrollReset: true })
  }

  const allCategories = listCategories()

  const showPlacesSection = category.tipos.includes('local')
  const allCategoryPlaces = showPlacesSection
    ? listPlacesByCategory(category.id)
    : []
  const allCategoryEvents = listEventsByCategory(category.id)
  const showEventsSection =
    category.tipos.includes('evento') || allCategoryEvents.length > 0

  const coverImage =
    allCategoryPlaces[0]?.imagens.principal ?? allCategoryEvents[0]?.imagem

  const places = showPlacesSection
    ? listPlacesByCategory(category.id, bairro || undefined)
    : []
  const categoryEvents = showEventsSection
    ? listEventsByCategory(category.id, {
        bairro: bairro || undefined,
        date: data || undefined,
      })
    : []

  const neighborhoods = [
    ...new Set([
      ...(showPlacesSection ? listNeighborhoods(category.id) : []),
      ...(showEventsSection ? listEventNeighborhoods(category.id) : []),
    ]),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  const isMixedCategory = showPlacesSection && showEventsSection
  const renderPlaces = showPlacesSection && activeTipo !== 'eventos'
  const renderEvents = showEventsSection && activeTipo !== 'locais'
  const showSectionHeadings = renderPlaces && renderEvents
  const showEventsFilter = showEventsSection && activeTipo !== 'locais'

  const visiblePlacesCount = renderPlaces ? places.length : 0
  const visibleEventsCount = renderEvents ? categoryEvents.length : 0
  const totalResults = visiblePlacesCount + visibleEventsCount
  const allResultsCount = places.length + categoryEvents.length
  const hasActiveFilters = bairro !== '' || data !== '' || activeTipo !== 'todos'

  const typeTabs: { value: ContentFilter; label: string; count: number }[] = [
    { value: 'todos', label: 'Todos', count: allResultsCount },
    { value: 'locais', label: 'Locais', count: places.length },
    { value: 'eventos', label: 'Eventos', count: categoryEvents.length },
  ]

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Mini-Hero temático da categoria */}
      <header className="relative flex items-center justify-between gap-3 overflow-hidden rounded-3xl bg-linear-to-r from-[#1e1b4b] via-[#4c1d95] to-brand px-4 py-4 text-white shadow-md sm:px-6 sm:py-5">
        {coverImage && (
          <img
            src={coverImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover opacity-25 grayscale"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-[#1e1b4b]/80 via-[#1e1b4b]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 -bottom-4 opacity-15"
        >
          {createElement(getCategoryIcon(category.id), {
            className: 'size-28 text-white sm:size-32',
            'aria-hidden': true,
          })}
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <Link
            to="/"
            aria-label="Voltar para o início"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md">
            {createElement(getCategoryIcon(category.id), {
              className: 'size-5',
              'aria-hidden': true,
            })}
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">
              {category.nome}
            </h1>
            <p className="text-xs font-semibold text-white/85">
              {formatCategorySummary(
                visiblePlacesCount,
                visibleEventsCount,
                bairro,
              )}
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="relative z-10 shrink-0 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-white/25"
          >
            Limpar filtros
          </button>
        )}
      </header>

      {/* Faixa de categorias em 1 linha limpa */}
      <CategoryStrip categories={allCategories} activeId={category.id} />

      {/* Filtros leves integrados ao fluxo */}
      {(neighborhoods.length > 0 || showEventsFilter) && (
        <section
          aria-label="Filtros"
          className={`grid grid-cols-1 gap-3.5 border-y border-gray-200/70 py-3.5 ${
            neighborhoods.length > 0 && showEventsFilter
              ? 'md:grid-cols-2 md:gap-6'
              : ''
          }`}
        >
          {neighborhoods.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                <MapPin className="size-3.5 text-brand" aria-hidden="true" />
                Bairro
              </span>
              <div className="scrollbar-none flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible">
                <button
                  type="button"
                  aria-pressed={bairro === ''}
                  onClick={() => replaceParams({ bairro: '' })}
                  className={chipClassName(bairro === '')}
                >
                  Todos
                </button>
                {neighborhoods.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={bairro === name}
                    onClick={() => replaceParams({ bairro: name })}
                    className={chipClassName(bairro === name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showEventsFilter && (
            <div
              className={`flex flex-col gap-2 ${
                neighborhoods.length > 0
                  ? 'border-t border-gray-200/70 pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-6'
                  : ''
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                <Calendar className="size-3.5 text-brand" aria-hidden="true" />
                Data dos eventos
              </span>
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
            </div>
          )}
        </section>
      )}

      {/* Abas de tipo (Todos / Locais / Eventos) com linha inferior */}
      {isMixedCategory && (
        <div
          role="group"
          aria-label="Tipo de conteúdo"
          className="flex items-center gap-6 border-b border-gray-200/80"
        >
          {typeTabs.map((tab) => {
            const isSelected = activeTipo === tab.value

            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => replaceParams({ tipo: tab.value })}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-xs transition-colors ${
                  isSelected
                    ? 'border-brand font-bold text-brand'
                    : 'border-transparent font-semibold text-gray-500 hover:text-gray-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isSelected
                      ? 'bg-brand-light text-brand'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {totalResults === 0 ? (
        <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-10 text-center">
          <p className="text-sm font-semibold text-gray-600">
            Nenhum local ou evento encontrado para os filtros selecionados.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="rounded-full bg-brand-light px-4 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              Limpar filtros
            </button>
          )}
        </section>
      ) : (
        <>
          {renderPlaces && (
            <PlacesSection
              key={`${category.id}-${bairro}`}
              places={places}
              showHeading={showSectionHeadings}
            />
          )}

          {renderEvents && (
            <EventsSection
              events={categoryEvents}
              showHeading={showSectionHeadings}
            />
          )}
        </>
      )}
    </div>
  )
}
