import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { listAdminPlaces, toggleAdminPlaceStatus } from '@/features/admin/adminStore'
import {
  adminButtonClassName,
  adminFieldClassName,
  type AdminStatusFilter,
} from '@/features/admin/adminStyles'
import { showAdminToast } from '@/features/admin/adminToast'
import { AdminConfirmDialog } from '@/features/admin/components/AdminConfirmDialog'
import {
  AdminListEmpty,
  AdminListFrame,
  AdminPageHeader,
  AdminSelect,
  RowActions,
  StatusLabel,
  StatusTabs,
} from '@/features/admin/components/AdminListUi'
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

  const [places, setPlaces] = useState<PlaceDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [neighborhoodFilter, setNeighborhoodFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>(() =>
    initialStatus === 'aprovado' || initialStatus === 'em_revisao' ? initialStatus : 'all',
  )
  const [page, setPage] = useState(1)
  const [pendingUnpublish, setPendingUnpublish] = useState<PlaceDto | null>(null)

  const neighborhoods = useMemo(() => listOfficialNeighborhoods(), [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        setLoading(true)
        setError(null)
        const data = await listAdminPlaces(controller.signal)
        if (!active) return
        setPlaces(data)
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Falha ao carregar locais.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const counts = useMemo(
    () => ({
      all: places.length,
      aprovado: places.filter((p) => p.status === 'aprovado').length,
      em_revisao: places.filter((p) => p.status === 'em_revisao').length,
    }),
    [places],
  )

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

  async function executeStatusToggle(place: PlaceDto) {
    try {
      setError(null)
      const updated = await toggleAdminPlaceStatus(place)
      setPlaces((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      showAdminToast(
        updated.status === 'aprovado'
          ? `"${updated.name}" publicado no catálogo!`
          : `"${updated.name}" movido para revisão.`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar status do local.')
    }
  }

  function handleStatusAction(place: PlaceDto) {
    if (place.status === 'aprovado') {
      setPendingUnpublish(place)
      return
    }
    void executeStatusToggle(place)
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
      <AdminPageHeader
        title="Locais"
        subtitle={
          loading
            ? 'Carregando locais...'
            : `${filteredPlaces.length} ${filteredPlaces.length === 1 ? 'local encontrado' : 'locais encontrados'}`
        }
        actions={
          <Link
            to="/admin/locais/novo"
            className={adminButtonClassName({ variant: 'primary', size: 'md' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Novo local</span>
          </Link>
        }
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <AdminListFrame
        toolbar={
          <>
            <StatusTabs
              value={statusFilter}
              counts={counts}
              onChange={(next) => {
                setStatusFilter(next)
                setPage(1)
              }}
            />

            <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3 lg:max-w-xl">
              <label className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 size-3.5 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Buscar local..."
                  aria-label="Buscar local"
                  className={`${adminFieldClassName} pl-8`}
                />
              </label>

              <AdminSelect
                compact
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                aria-label="Filtrar por categoria"
              >
                <option value="">Categoria</option>
                {placeCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nome}
                  </option>
                ))}
              </AdminSelect>

              <AdminSelect
                compact
                value={neighborhoodFilter}
                onChange={(e) => {
                  setNeighborhoodFilter(e.target.value)
                  setPage(1)
                }}
                aria-label="Filtrar por bairro"
              >
                <option value="">Bairro</option>
                {neighborhoods.map((n) => (
                  <option key={n.id} value={n.nome}>
                    {n.nome}
                  </option>
                ))}
              </AdminSelect>
            </div>
          </>
        }
      >
        {loading ? (
          <div className="px-6 py-14 text-center text-sm text-gray-500">Carregando locais...</div>
        ) : paginatedPlaces.length === 0 ? (
          <AdminListEmpty onClear={clearFilters} />
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {paginatedPlaces.map((place) => {
                const missingFields = [
                  !place.verification.address && 'endereço',
                  !place.verification.schedule && 'horário',
                  !place.verification.coordinates && 'mapa',
                ].filter(Boolean)

                return (
                  <article
                    key={place.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3 transition-colors hover:bg-gray-50/80 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AdminThumbnail src={place.images.main} alt={place.name} kind="place" size="sm" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-sm font-bold text-gray-900">{place.name}</h2>
                          <StatusLabel status={place.status} />
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                          <span>{categoryNames.get(place.categoryId) ?? place.categoryId}</span>
                          <span aria-hidden="true">·</span>
                          <span>{place.address.neighborhood ?? 'Sem bairro'}</span>
                          <span aria-hidden="true">·</span>
                          {missingFields.length > 0 ? (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                              <AlertCircle className="size-3" aria-hidden="true" />
                              Falta {missingFields.join(', ')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                              <CheckCircle2 className="size-3" aria-hidden="true" />
                              Completo
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <RowActions
                      status={place.status}
                      editTo={`/admin/locais/${place.id}/editar`}
                      onToggleStatus={() => handleStatusAction(place)}
                    />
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
      </AdminListFrame>

      <AdminConfirmDialog
        open={pendingUnpublish !== null}
        title={`Tirar "${pendingUnpublish?.name ?? ''}" do ar?`}
        description="Ele ficará oculto no catálogo público até ser aprovado novamente."
        confirmLabel="Mover p/ revisão"
        onCancel={() => setPendingUnpublish(null)}
        onConfirm={() => {
          if (pendingUnpublish) {
            const target = pendingUnpublish
            setPendingUnpublish(null)
            void executeStatusToggle(target)
          }
        }}
      />
    </div>
  )
}
