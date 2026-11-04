import { ChevronRight, Search, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router'

import { listCategories } from '@/features/categories/categories'
import {
  getCategoryIcon,
  getCategoryStyle,
} from '@/features/categories/categoryIcons'
import { PlaceCard } from '@/features/places/components/PlaceCard'
import { listPlaces } from '@/features/places/places'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import heroImage from '@/assets/hero-restaurante.jpg'

/** Locais por página do feed (múltiplo de 6 para fechar as grades de 1, 2 e 3 colunas). */
const PLACES_PAGE_SIZE = 6

export function HomePage() {
  useDocumentTitle()

  const categories = listCategories('local')
  const places = listPlaces()
  const {
    visible: visiblePlaces,
    hasMore,
    sentinelRef,
  } = useInfiniteList(places, PLACES_PAGE_SIZE)

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Hero Banner estilo PWA / App */}
      <section className="relative flex min-h-[200px] flex-col justify-end overflow-hidden rounded-3xl bg-slate-900 px-3.5 pt-20 pb-2.5 text-white shadow-lg sm:min-h-[240px] sm:px-5 sm:pb-4">
        {/* Imagem de fundo + overlay escuro para legibilidade (degradê de baixo para cima) */}
        <img
          src={heroImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/45 to-slate-950/5"
        />

        <div className="relative z-10 flex flex-col">
          <h1 className="px-1 text-xl leading-tight font-extrabold text-white sm:text-2xl">
            O que você procura hoje?
          </h1>
          <p className="mt-1 max-w-[16rem] px-1 text-sm leading-snug text-white/90 sm:max-w-none">
            Descubra lugares, festas e eventos em Porto Velho.
          </p>

          <form
            action="/busca"
            method="get"
            className="mt-3.5 flex h-10 items-center gap-2 rounded-full bg-white pr-3 pl-4 shadow-md"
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
              className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            <Link
              to="/busca"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
              aria-label="Filtros"
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
            </Link>
          </form>
        </div>
      </section>

      {/* Seção de Categorias */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg">
            Categorias
          </h2>
          <Link
            to="/busca"
            className="text-xs font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            Ver todas
          </Link>
        </div>

        <div className="scroll-brand flex gap-3 overflow-x-auto pt-1 pb-4">
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.id)
            const style = getCategoryStyle(category.id)

            return (
              <Link
                key={category.id}
                to={`/categoria/${category.id}`}
                className="group flex w-[108px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white px-2 py-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <span
                  className={`flex size-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.bg} ${style.text}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="w-full text-center text-xs font-semibold text-gray-700 transition-colors group-hover:text-gray-900">
                  {category.nome}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Seção Descubra em Porto Velho */}
      <section className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg">
            Descubra em Porto Velho
          </h2>
          <Link
            to="/busca"
            className="flex items-center gap-0.5 text-xs font-semibold text-gray-500 transition-colors hover:text-brand"
            aria-label="Ver mais locais"
          >
            <span>Ver mais</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 md:grid-cols-3">
          {visiblePlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>

        {/* Sentinela do feed: ao entrar na tela, libera a próxima página de locais */}
        {hasMore ? (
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
        ) : (
          <p className="py-4 text-center text-xs font-semibold text-gray-400">
            Você viu todos os locais de Porto Velho.
          </p>
        )}
      </section>
    </div>
  )
}
