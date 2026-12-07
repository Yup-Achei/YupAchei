import { Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { LoadMoreIndicator } from '@/components/ui/LoadMoreIndicator'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { cardClassName, cardGridClassName, pageClassName } from '@/components/ui/styles'
import { listCategories } from '@/features/categories/categories'
import {
  getCategoryIcon,
  getCategoryStyle,
} from '@/features/categories/categoryIcons'
import { EventCard } from '@/features/events/components/EventCard'
import { listEvents } from '@/features/events/events'
import { PlaceCard } from '@/features/places/components/PlaceCard'
import { listPlaces, type Place } from '@/features/places/places'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import heroImage from '@/assets/hero-restaurante.jpg'
import {
  HorizontalScrollItem,
  HorizontalScrollSection,
  SeeMoreLink,
} from '@/pages/home/HorizontalScrollSection'
import { fetchCategories } from '@/services/categoriesService'
import { fetchPlaces } from '@/services/placesService'

/** Locais por página do feed (múltiplo de 6 para fechar as grades de 1, 2 e 3 colunas). */
const PLACES_PAGE_SIZE = 6

const FEATURED_LIMIT = 4
const TOP_RATED_LIMIT = 4
const THEMED_LIMIT = 4
const EVENTS_LIMIT = 4

/** Categorias e tags de vida noturna (não há categoria "festas" para locais nos mocks). */
const NIGHTLIFE_CATEGORY_IDS = ['bares']
const NIGHTLIFE_TAG_IDS = ['musica-ao-vivo']
/** Lazer ao ar livre: passeios e esportes com a tag "ar-livre". */
const OUTDOOR_CATEGORY_IDS = ['passeios', 'esportes']
const OUTDOOR_TAG_ID = 'ar-livre'

/** Ordena por nota média e, no empate, por número de avaliações. */
function byRatingDesc(a: Place, b: Place) {
  return (
    b.avaliacao.media - a.avaliacao.media || b.avaliacao.total - a.avaliacao.total
  )
}

/**
 * Indicações editoriais: locais patrocinados; sem patrocinados nos mocks,
 * usa os mais bem avaliados como curadoria.
 */
function selectFeatured(places: readonly Place[]) {
  const sponsored = places.filter((place) => place.patrocinado)
  const pool = sponsored.length > 0 ? sponsored : places.filter((p) => p.avaliacao.total > 0)
  return [...pool].sort(byRatingDesc).slice(0, FEATURED_LIMIT)
}

function selectTopRated(places: readonly Place[], excludeIds: Set<string>) {
  return places
    .filter((place) => place.avaliacao.total > 0 && !excludeIds.has(place.id))
    .sort(byRatingDesc)
    .slice(0, TOP_RATED_LIMIT)
}

function selectNightlife(places: readonly Place[]) {
  return places
    .filter(
      (place) =>
        NIGHTLIFE_CATEGORY_IDS.includes(place.categoriaId) ||
        place.tags.some((tag) => NIGHTLIFE_TAG_IDS.includes(tag)),
    )
    .slice(0, THEMED_LIMIT)
}

function selectOutdoor(places: readonly Place[]) {
  return places
    .filter(
      (place) =>
        OUTDOOR_CATEGORY_IDS.includes(place.categoriaId) &&
        place.tags.includes(OUTDOOR_TAG_ID),
    )
    .sort(byRatingDesc)
    .slice(0, THEMED_LIMIT)
}

export function HomePage() {
  useDocumentTitle()

  const [categories, setCategories] = useState(() => listCategories('local'))
  const [places, setPlaces] = useState(() => listPlaces())

  useEffect(() => {
    const controller = new AbortController()

    fetchCategories('local', controller.signal)
      .then((data) => {
        if (!controller.signal.aborted && data.length > 0) {
          setCategories(data)
        }
      })
      .catch(() => undefined)

    fetchPlaces(undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted && data.length > 0) {
          setPlaces(data)
        }
      })
      .catch(() => undefined)

    return () => {
      controller.abort()
    }
  }, [])

  const {
    visible: visiblePlaces,
    hasMore,
    sentinelRef,
  } = useInfiniteList(places, PLACES_PAGE_SIZE)

  const featured = selectFeatured(places)
  const topRated = selectTopRated(places, new Set(featured.map((place) => place.id)))
  const nightlife = selectNightlife(places)
  const outdoor = selectOutdoor(places)
  // Já vêm sem os encerrados e do mais próximo ao mais distante.
  const upcomingEvents = listEvents().slice(0, EVENTS_LIMIT)

  return (
    <div className={pageClassName}>
      <PageHero
        title="O que você procura hoje?"
        subtitle="Descubra lugares, festas e eventos em Porto Velho."
        image={heroImage}
        size="lg"
      >
        <form
          action="/busca"
          method="get"
          className="mt-3.5 flex h-10 items-center gap-2 rounded-full bg-white pr-3 pl-4 shadow-md md:mt-5 md:h-12 md:max-w-xl md:pr-4 md:pl-5 lg:max-w-2xl"
        >
          <Search
            className="size-4 shrink-0 text-gray-400 sm:size-5"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            placeholder="Buscar por nome ou bairro..."
            maxLength={80}
            className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none md:text-base"
          />
          <Link
            to="/busca"
            // A busca abre com o painel de filtros à mostra no celular.
            state={{ openFilters: true }}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-gray-100 hover:text-gray-900 md:size-9"
            aria-label="Filtros"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
          </Link>
        </form>
      </PageHero>

      {/* Seção de Categorias */}
      <section className="flex flex-col gap-3">
        <SectionHeader
          title="Categorias"
          aside={
            <Link
              to="/busca"
              className="text-xs font-semibold text-brand transition-colors hover:text-brand-hover sm:text-sm"
            >
              Ver todas
            </Link>
          }
        />

        <div className="scroll-brand flex gap-3 overflow-x-auto pt-1 pb-4 md:grid md:grid-cols-6 md:gap-3.5 md:overflow-visible md:pb-0 lg:gap-4">
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.id)
            const style = getCategoryStyle(category.id)

            return (
              <Link
                key={category.id}
                to={`/categoria/${category.id}`}
                className={`group flex w-[108px] shrink-0 flex-col items-center justify-center gap-2 ${cardClassName} px-2 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm md:w-auto md:shrink md:py-4 md:px-3 lg:py-5`}
              >
                <span
                  className={`flex size-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 md:size-12 md:rounded-2xl lg:size-14 ${style.bg} ${style.text}`}
                >
                  <Icon className="size-5 md:size-6 lg:size-7" aria-hidden="true" />
                </span>
                <span className="w-full text-center text-xs font-semibold text-gray-700 transition-colors group-hover:text-gray-900 md:text-sm">
                  {category.nome}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {featured.length > 0 && (
        <HorizontalScrollSection
          title="Indicações do Yup Achei"
          linkTo="/busca"
          columns={4}
        >
          {featured.map((place) => (
            <HorizontalScrollItem key={place.id} badge="⭐ Yup indica">
              <PlaceCard place={place} />
            </HorizontalScrollItem>
          ))}
        </HorizontalScrollSection>
      )}

      {upcomingEvents.length > 0 && (
        <HorizontalScrollSection title="Próximos eventos" linkTo="/eventos" columns={4}>
          {upcomingEvents.map((event) => (
            <HorizontalScrollItem key={event.id}>
              <EventCard event={event} />
            </HorizontalScrollItem>
          ))}
        </HorizontalScrollSection>
      )}

      {topRated.length > 0 && (
        <HorizontalScrollSection
          title="Melhores avaliados"
          linkTo="/busca"
          columns={4}
        >
          {topRated.map((place) => (
            <HorizontalScrollItem
              key={place.id}
              badge={`⭐ ${place.avaliacao.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}`}
            >
              <PlaceCard place={place} />
            </HorizontalScrollItem>
          ))}
        </HorizontalScrollSection>
      )}

      {nightlife.length > 0 && (
        <HorizontalScrollSection
          title="Vida Noturna"
          linkTo={`/categoria/${NIGHTLIFE_CATEGORY_IDS[0]}`}
          linkLabel="Ver todos"
          columns={4}
        >
          {nightlife.map((place) => (
            <HorizontalScrollItem key={place.id}>
              <PlaceCard place={place} />
            </HorizontalScrollItem>
          ))}
        </HorizontalScrollSection>
      )}

      {outdoor.length > 0 && (
        <HorizontalScrollSection
          title="Passeios ao ar livre"
          linkTo={`/categoria/${OUTDOOR_CATEGORY_IDS[0]}`}
          linkLabel="Ver todos"
          columns={4}
        >
          {outdoor.map((place) => (
            <HorizontalScrollItem key={place.id}>
              <PlaceCard place={place} />
            </HorizontalScrollItem>
          ))}
        </HorizontalScrollSection>
      )}

      {/* Seção Descubra em Porto Velho */}
      <section aria-label="Descubra em Porto Velho" className="flex flex-col gap-3.5">
        <SectionHeader
          title="Descubra em Porto Velho"
          aside={<SeeMoreLink to="/busca" label="Ver mais" ariaLabel="Ver mais locais" />}
        />

        <div className={cardGridClassName}>
          {visiblePlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>

        {/* Sentinela do feed: ao entrar na tela, libera a próxima página de locais */}
        {hasMore ? (
          <LoadMoreIndicator ref={sentinelRef} label="Carregando mais locais..." />
        ) : (
          <p className="py-4 text-center text-xs font-semibold text-gray-500 sm:text-sm">
            Você viu todos os locais de Porto Velho.
          </p>
        )}
      </section>
    </div>
  )
}
