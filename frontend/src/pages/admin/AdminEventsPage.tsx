import { useMemo, useState } from 'react'
import { Calendar, Edit3, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { EmptyState } from '@/components/ui/EmptyState'
import { buttonClassName, cardClassName, panelClassName } from '@/components/ui/styles'
import { listAdminEvents, toggleAdminEventStatus } from '@/features/admin/adminStore'
import { showAdminToast } from '@/features/admin/adminToast'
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

  const [events, setEvents] = useState<EventDto[]>(() => listAdminEvents())
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'aprovado' | 'em_revisao'>(() =>
    initialStatus === 'aprovado' || initialStatus === 'em_revisao' ? initialStatus : 'all',
  )
  const [page, setPage] = useState(1)
  const [nowMs] = useState(() => Date.now())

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

  function handleToggleStatus(id: string) {
    const updated = toggleAdminEventStatus(id)
    if (updated) {
      setEvents(listAdminEvents())
      showAdminToast(
        updated.status === 'aprovado'
          ? `"${updated.title}" publicado na agenda!`
          : `"${updated.title}" movido para revisão.`,
      )
    }
  }

  function clearFilters() {
    setSearch('')
    setCategoryFilter('')
    setStatusFilter('all')
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Eventos</h1>
          <p className="text-sm text-gray-500">
            {filteredEvents.length}{' '}
            {filteredEvents.length === 1 ? 'evento encontrado' : 'eventos encontrados'}
          </p>
        </div>

        <Link to="/admin/eventos/novo" className={buttonClassName({ variant: 'primary', size: 'md' })}>
          <Plus className="size-4" aria-hidden="true" />
          <span>Novo evento</span>
        </Link>
      </div>

      <section aria-label="Filtros de eventos" className={`${panelClassName} flex flex-col gap-3 p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `Todos (${events.length})` },
              {
                id: 'aprovado',
                label: `No ar (${events.filter((e) => e.status === 'aprovado').length})`,
              },
              {
                id: 'em_revisao',
                label: `Em revisão (${events.filter((e) => e.status === 'em_revisao').length})`,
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Buscar por título..."
              aria-label="Buscar evento"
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
            {eventCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nome}
              </option>
            ))}
          </select>
        </div>
      </section>

      {paginatedEvents.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Nenhum evento encontrado"
          message="Tente ajustar os filtros para visualizar os eventos cadastrados."
          actions={[{ label: 'Limpar filtros', onClick: clearFilters }]}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {paginatedEvents.map((event) => {
              const isExpired = new Date(event.endDate).getTime() < nowMs

              return (
                <article
                  key={event.id}
                  className={`${cardClassName} flex flex-col justify-between gap-4 p-4 transition-shadow hover:shadow-md sm:flex-row sm:items-center`}
                >
                  <div className="flex items-start gap-3.5">
                    <AdminThumbnail src={event.image} alt={event.title} kind="event" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-gray-900">{event.title}</h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            event.status === 'aprovado'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {event.status === 'aprovado' ? 'No ar' : 'Em revisão'}
                        </span>
                        {isExpired && (
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-bold text-gray-600">
                            Encerrado
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                        <Calendar className="size-3.5" aria-hidden="true" />
                        <span>
                          {categoryNames.get(event.categoryId) ?? event.categoryId} ·{' '}
                          {new Date(event.startDate).toLocaleDateString('pt-BR')} até{' '}
                          {new Date(event.endDate).toLocaleDateString('pt-BR')}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(event.id)}
                      className={buttonClassName({ variant: 'outline', size: 'sm' })}
                    >
                      {event.status === 'aprovado' ? 'Mover p/ revisão' : 'Aprovar'}
                    </button>
                    <Link
                      to={`/admin/eventos/${event.id}/editar`}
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
            totalItems={filteredEvents.length}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
