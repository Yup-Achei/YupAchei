import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Edit3, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { EmptyState } from '@/components/ui/EmptyState'
import { buttonClassName, cardClassName, panelClassName } from '@/components/ui/styles'
import { listAdminPlaces, toggleAdminPlaceStatus } from '@/features/admin/adminStore'
import { showAdminToast } from '@/features/admin/adminToast'
import { AdminPagination } from '@/features/admin/components/AdminPagination'
import { AdminThumbnail } from '@/features/admin/components/AdminThumbnail'
import { listOfficialNeighborhoods } from '@/features/neighborhoods/neighborhoods'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import categoriasJson from '@/mocks/categorias.json'
import type { PlaceDto } from '@/types/api'

const PAGE_SIZE = 8
const placeCategories = categoriasJson.filter((c) => c.tipos.includes('local'))
const categoryNames = new Map(placeCategories.map((c) => [c.id, c.nome]))

export function AdminPlacesPage() {
  useDocumentTitle('Locais | Admin')

  const [searchParams] = useSearchParams()
  const initialStatus = searchParams.get('status')

  const [places, setPlaces] = useState<PlaceDto[]>(() => listAdminPlaces())
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [neighborhoodFilter, setNeighborhoodFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'aprovado' | 'em_revisao'>(() =>
    initialStatus === 'aprovado' || initialStatus === 'em_revisao' ? initialStatus : 'all',
  )
  const [page, setPage] = useState(1)

  const neighborhoods = useMemo(() => listOfficialNeighborhoods(), [])

  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLowerCase()
    return places.filter((place) => {
      if (
        query &&
        !place.name.toLowerCase().includes(query) &&
        !place.slug.toLowerCase().includes(query)
      ) {
        return false
      }
      if (categoryFilter && place.categoryId !== categoryFilter) {
        return false
      }
      if (neighborhoodFilter && place.address.neighborhood !== neighborhoodFilter) {
        return false
      }
      if (statusFilter !== 'all' && place.status !== statusFilter) {
        return false
      }
      return true
    })
  }, [places, search, categoryFilter, neighborhoodFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredPlaces.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedPlaces = useMemo(
    () => filteredPlaces.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredPlaces, safePage],
  )

  function handleToggleStatus(id: string) {
    const updated = toggleAdminPlaceStatus(id)
    if (updated) {
      setPlaces(listAdminPlaces())
      showAdminToast(
        updated.status === 'aprovado'
          ? `"${updated.name}" publicado no catálogo!`
          : `"${updated.name}" movido para revisão.`,
      )
    }
  }

  function clearFilters() {
    setSearch('')
    setCategoryFilter('')
    setNeighborhoodFilter('')
    setStatusFilter('all')
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Locais</h1>
          <p className="text-sm text-gray-500">
            {filteredPlaces.length} {filteredPlaces.length === 1 ? 'local encontrado' : 'locais encontrados'}
          </p>
        </div>

        <Link to="/admin/locais/novo" className={buttonClassName({ variant: 'primary', size: 'md' })}>
          <Plus className="size-4" aria-hidden="true" />
          <span>Novo local</span>
        </Link>
      </div>

      <section aria-label="Filtros de locais" className={`${panelClassName} flex flex-col gap-3 p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `Todos (${places.length})` },
              {
                id: 'aprovado',
                label: `No ar (${places.filter((p) => p.status === 'aprovado').length})`,
              },
              {
                id: 'em_revisao',
                label: `Em revisão (${places.filter((p) => p.status === 'em_revisao').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id)
                setPage(1)
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                statusFilter === tab.id
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Buscar por nome..."
              aria-label="Buscar local"
              className="h-10 w-full rounded-xl border border-gray-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </label>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filtrar por categoria"
            className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          >
            <option value="">Todas as categorias</option>
            {placeCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nome}
              </option>
            ))}
          </select>

          <select
            value={neighborhoodFilter}
            onChange={(e) => {
              setNeighborhoodFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filtrar por bairro"
            className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          >
            <option value="">Todos os bairros</option>
            {neighborhoods.map((n) => (
              <option key={n.id} value={n.nome}>
                {n.nome}
              </option>
            ))}
          </select>
        </div>
      </section>

      {paginatedPlaces.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Nenhum local encontrado"
          message="Tente limpar ou ajustar os filtros para visualizar os locais cadastrados."
          actions={[{ label: 'Limpar filtros', onClick: clearFilters }]}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {paginatedPlaces.map((place) => {
              const missingVerification =
                !place.verification.address ||
                !place.verification.schedule ||
                !place.verification.coordinates

              return (
                <article
                  key={place.id}
                  className={`${cardClassName} flex flex-col justify-between gap-4 p-4 transition-shadow hover:shadow-md sm:flex-row sm:items-center`}
                >
                  <div className="flex items-start gap-3.5">
                    <AdminThumbnail src={place.images.main} alt={place.name} kind="place" />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-gray-900">{place.name}</h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            place.status === 'aprovado'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {place.status === 'aprovado' ? 'No ar' : 'Em revisão'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {categoryNames.get(place.categoryId) ?? place.categoryId} ·{' '}
                        {place.address.neighborhood ?? 'Sem bairro'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                        {missingVerification ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                            <AlertCircle className="size-3" aria-hidden="true" />
                            Pendência:{' '}
                            {[
                              !place.verification.address && 'endereço',
                              !place.verification.schedule && 'horário',
                              !place.verification.coordinates && 'coordenadas',
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                            <CheckCircle2 className="size-3" aria-hidden="true" />
                            Dados completos
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(place.id)}
                      className={buttonClassName({ variant: 'outline', size: 'sm' })}
                    >
                      {place.status === 'aprovado' ? 'Mover p/ revisão' : 'Aprovar'}
                    </button>
                    <Link
                      to={`/admin/locais/${place.id}/editar`}
                      className={buttonClassName({ variant: 'soft', size: 'sm' })}
                    >
                      <Edit3 className="size-3.5" aria-hidden="true" />
                      <span>Editar</span>
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>

          <AdminPagination
            page={safePage}
            pageSize={PAGE_SIZE}
            totalItems={filteredPlaces.length}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
