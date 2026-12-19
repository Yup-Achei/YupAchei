import { useEffect, useMemo, useState } from 'react'
import { Calendar, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { listAdminEvents, toggleAdminEventStatus } from '@/features/admin/adminStore'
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
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import categoriasJson from '@/mocks/categorias.json'
import type { EventDto } from '@/types/api'

const PAGE_SIZE = 8
const eventCategories = categoriasJson.filter((c) => c.tipos.includes('evento'))
const categoryNames = new Map(eventCategories.map((c) => [c.id, c.nome]))

export function AdminEventsPage() {
  useDocumentTitle('Eventos | Admin')

  const [searchParams] = useSearchParams()
  const initialStatus = searchParams.get('status')

  const [events, setEvents] = useState<EventDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>(() =>
    initialStatus === 'aprovado' || initialStatus === 'em_revisao' ? initialStatus : 'all',
  )
  const [page, setPage] = useState(1)
  const [nowMs] = useState(() => Date.now())
  const [pendingUnpublish, setPendingUnpublish] = useState<EventDto | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        setLoading(true)
        setError(null)
        const data = await listAdminEvents(controller.signal)
        if (!active) return
        setEvents(data)
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Falha ao carregar eventos.')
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
      all: events.length,
      aprovado: events.filter((e) => e.status === 'aprovado').length,
      em_revisao: events.filter((e) => e.status === 'em_revisao').length,
    }),
    [events],
  )

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase()
    return events.filter((event) => {
      if (
        query &&
        !event.title.toLowerCase().includes(query) &&
        !event.slug.toLowerCase().includes(query)
      ) {
        return false
      }
      if (categoryFilter && event.categoryId !== categoryFilter) {
        return false
      }
      if (statusFilter !== 'all' && event.status !== statusFilter) {
        return false
      }
      return true
    })
  }, [events, search, categoryFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedEvents = useMemo(
    () => filteredEvents.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredEvents, safePage],
  )

  async function executeStatusToggle(event: EventDto) {
    try {
      setError(null)
      const updated = await toggleAdminEventStatus(event)
      setEvents((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      showAdminToast(
        updated.status === 'aprovado'
          ? `"${updated.title}" publicado na agenda!`
          : `"${updated.title}" movido para revisão.`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar status do evento.')
    }
  }

  function handleStatusAction(event: EventDto) {
    if (event.status === 'aprovado') {
      setPendingUnpublish(event)
      return
    }
    void executeStatusToggle(event)
  }

  function clearFilters() {
    setSearch('')
    setCategoryFilter('')
    setStatusFilter('all')
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        title="Eventos"
        subtitle={
          loading
            ? 'Carregando eventos...'
            : `${filteredEvents.length} ${filteredEvents.length === 1 ? 'evento encontrado' : 'eventos encontrados'}`
        }
        actions={
          <Link
            to="/admin/eventos/novo"
            className={adminButtonClassName({ variant: 'primary', size: 'md' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Novo evento</span>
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

            <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 lg:max-w-md">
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
                  placeholder="Buscar evento..."
                  aria-label="Buscar evento"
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
                {eventCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nome}
                  </option>
                ))}
              </AdminSelect>
            </div>
          </>
        }
      >
        {loading ? (
          <div className="px-6 py-14 text-center text-sm text-gray-500">Carregando eventos...</div>
        ) : paginatedEvents.length === 0 ? (
          <AdminListEmpty onClear={clearFilters} />
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {paginatedEvents.map((event) => {
                const isExpired = new Date(event.endDate).getTime() < nowMs

                return (
                  <article
                    key={event.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3 transition-colors hover:bg-gray-50/80 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AdminThumbnail src={event.image} alt={event.title} kind="event" size="sm" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-sm font-bold text-gray-900">{event.title}</h2>
                          <StatusLabel status={event.status} />
                          {isExpired && (
                            <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-500">
                              Encerrado
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                          <Calendar className="size-3" aria-hidden="true" />
                          <span>
                            {categoryNames.get(event.categoryId) ?? event.categoryId} ·{' '}
                            {new Date(event.startDate).toLocaleDateString('pt-BR')} até{' '}
                            {new Date(event.endDate).toLocaleDateString('pt-BR')}
                          </span>
                        </p>
                      </div>
                    </div>

                    <RowActions
                      status={event.status}
                      editTo={`/admin/eventos/${event.id}/editar`}
                      onToggleStatus={() => handleStatusAction(event)}
                    />
                  </article>
                )
              })}
            </div>

            <AdminPagination
              page={safePage}
              pageSize={PAGE_SIZE}
              totalItems={filteredEvents.length}
              onPageChange={setPage}
            />
          </>
        )}
      </AdminListFrame>

      <AdminConfirmDialog
        open={pendingUnpublish !== null}
        title={`Tirar "${pendingUnpublish?.title ?? ''}" do ar?`}
        description="Ele ficará oculto da agenda pública até ser aprovado novamente."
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
