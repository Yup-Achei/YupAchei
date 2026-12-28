import { Clock, MapPin, Search, SearchX, SlidersHorizontal, Star, Tag, Wallet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'

import { heroRestaurante } from '@/assets/heroRestaurante'
import { FilterCheckbox, FilterGroup, FilterPanel } from '@/components/filters/FilterPanel'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadMoreIndicator } from '@/components/ui/LoadMoreIndicator'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { pageClassName } from '@/components/ui/styles'
import { listCategories } from '@/features/categories/categories'
import { LazySearchMap } from '@/features/places/components/LazySearchMap'
import { PlaceCompactCard } from '@/features/places/components/PlaceCompactCard'
import {
  emptySearchFilters,
  parseSearchParams,
  periods,
  priceLabels,
  searchPlaces,
  toSearchParams,
  type PlaceSearchFilters,
} from '@/features/places/placeSearch'
import { usePlaces } from '@/hooks/useCatalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import { chipClassName } from '@/lib/chipClassName'

export function SearchPage() {
  useDocumentTitle('Busca')

  const allPlaces = usePlaces()
  const neighborhoods = [
    ...new Set(allPlaces.flatMap((place) => place.endereco.bairro ?? [])),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseSearchParams(searchParams)
  const results = searchPlaces(allPlaces, filters)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = results.find((place) => place.id === selectedId)
  // O local tocado no mapa vai para o início: aparece mesmo que ainda não tivesse sido carregado.
  const ordered = selected ? [selected, ...results.filter((place) => place !== selected)] : results
  const { visible, hasMore, sentinelRef } = useInfiniteList(ordered, 8)
  const selectedRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    // O jsdom dos testes não implementa scrollIntoView.
    selectedRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  }, [selectedId])
  // Cada categoria marcada conta como um filtro, igual à tela de Eventos.
  const activeFiltersCount = toSearchParams(filters).size
  const openFilters = Boolean((useLocation().state as { openFilters?: boolean } | null)?.openFilters)

  function changeFilters(next: PlaceSearchFilters) {
    setSearchParams(toSearchParams(next), { replace: true, preventScrollReset: true })
  }

  const clearFilters = () => changeFilters(emptySearchFilters)

  function toggleCategory(id: string) {
    changeFilters({
      ...filters,
      categorias: filters.categorias.includes(id)
        ? filters.categorias.filter((item) => item !== id)
        : [...filters.categorias, id],
    })
  }

  return (
    <div className={pageClassName}>
      <PageHero
        title="Descubra novos lugares"
        subtitle="Restaurantes, bares, cafés e passeios em Porto Velho."
        image={heroRestaurante.src}
        imageSrcSet={heroRestaurante.srcSet}
        tone="brand"
        size="lg"
      >
        <label className="mt-3.5 flex h-10 items-center gap-2 rounded-full bg-white px-4 shadow-md focus-within:ring-2 focus-within:ring-brand/40 md:mt-5 md:h-12 md:max-w-xl md:px-5 lg:max-w-2xl">
          <Search className="size-4 shrink-0 text-gray-400 sm:size-5" aria-hidden="true" />
          <span className="sr-only">Buscar por nome ou bairro</span>
          <input
            type="search"
            value={filters.q}
            onChange={(changeEvent) => changeFilters({ ...filters, q: changeEvent.target.value })}
            placeholder="Buscar por nome ou bairro..."
            maxLength={80}
            className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none md:text-base"
          />
        </label>
      </PageHero>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <FilterPanel
          activeCount={activeFiltersCount}
          onClear={clearFilters}
          defaultOpen={openFilters}
        >
          <FilterGroup title="Destaques" icon={Star}>
            <FilterCheckbox
              label="Indicações do Yup Achei"
              checked={filters.indicacao}
              onChange={() => changeFilters({ ...filters, indicacao: !filters.indicacao })}
            />
            <FilterCheckbox
              label="Melhores avaliados"
              checked={filters.avaliados}
              onChange={() => changeFilters({ ...filters, avaliados: !filters.avaliados })}
            />
            <FilterCheckbox
              label="Vida Noturna"
              checked={filters.noturna}
              onChange={() => changeFilters({ ...filters, noturna: !filters.noturna })}
            />
            <FilterCheckbox
              label="Passeios ao ar livre"
              checked={filters.arlivre}
              onChange={() => changeFilters({ ...filters, arlivre: !filters.arlivre })}
            />
          </FilterGroup>

          <FilterGroup title="Categorias" icon={Tag}>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-1">
              {listCategories('local').map((category) => (
                <FilterCheckbox
                  key={category.id}
                  label={category.nome}
                  checked={filters.categorias.includes(category.id)}
                  onChange={() => toggleCategory(category.id)}
                />
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Localização" icon={MapPin}>
            <select
              aria-label="Bairro"
              value={filters.bairro}
              onChange={(changeEvent) =>
                changeFilters({ ...filters, bairro: changeEvent.target.value })
              }
              className="h-10 w-full cursor-pointer rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 shadow-2xs focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
            >
              <option value="">Todos os bairros</option>
              {neighborhoods.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </FilterGroup>

          <FilterGroup title="Faixa de preço" icon={Wallet}>
            <div className="flex flex-wrap gap-2">
              {priceLabels.map((label, level) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={filters.preco === level}
                  // Tocar de novo no marcado volta a aceitar qualquer preço.
                  onClick={() =>
                    changeFilters({ ...filters, preco: filters.preco === level ? null : level })
                  }
                  className={chipClassName(filters.preco === level)}
                >
                  {label}
                </button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Horário" icon={Clock}>
            <div className="flex flex-wrap gap-2">
              {periods.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filters.periodo === id}
                  onClick={() =>
                    changeFilters({ ...filters, periodo: filters.periodo === id ? null : id })
                  }
                  className={chipClassName(filters.periodo === id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <FilterCheckbox
              label="Apenas abertos agora"
              checked={filters.abertoAgora}
              onChange={() => changeFilters({ ...filters, abertoAgora: !filters.abertoAgora })}
            />
          </FilterGroup>

          <FilterGroup title="Comodidades" icon={SlidersHorizontal}>
            <FilterCheckbox
              label="Com estacionamento"
              checked={filters.estacionamento}
              onChange={() =>
                changeFilters({ ...filters, estacionamento: !filters.estacionamento })
              }
            />
          </FilterGroup>
        </FilterPanel>

        <section aria-labelledby="resultados-busca" className="flex flex-col gap-3.5">
          <SectionHeader
            id="resultados-busca"
            title="Locais em Porto Velho"
            aside={
              <span
                role="status"
                className="shrink-0 text-xs font-semibold text-gray-500 sm:text-sm"
              >
                {results.length === 1 ? '1 local' : `${results.length} locais`}
              </span>
            }
          />

          {results.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Nenhum local encontrado"
              message="Tente outro nome ou bairro, ou limpe os filtros."
              actions={[{ label: 'Limpar filtros', onClick: clearFilters, variant: 'soft' }]}
            />
          ) : (
            <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,22rem)_1fr] xl:items-start xl:gap-5">
              {/* O mapa vem antes da lista; em telas largas fica à direita e acompanha a rolagem. */}
              <LazySearchMap
                places={results}
                selectedId={selected?.id ?? null}
                onSelect={setSelectedId}
                className="h-[42dvh] min-h-64 xl:sticky xl:top-20 xl:order-2 xl:h-[calc(100dvh-7rem)]"
              />
              <div className="flex flex-col gap-4">
                <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-1">
                  {visible.map((place) => (
                    <li
                      key={place.id}
                      ref={place === selected ? selectedRef : undefined}
                      // Folga para o card não parar embaixo do cabeçalho fixo ou da barra inferior.
                      className="scroll-mt-20 scroll-mb-20"
                    >
                      <PlaceCompactCard place={place} selected={place === selected} />
                    </li>
                  ))}
                </ul>
                {hasMore && (
                  <LoadMoreIndicator ref={sentinelRef} label="Carregando mais locais..." />
                )}
              </div>
            </div>
          )}
        </section>
      </div>

    </div>
  )
}
