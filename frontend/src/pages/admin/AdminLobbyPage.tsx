import { useEffect, useState } from 'react'
import { ArrowRight, Calendar, Layers, MapPin, Plus, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import { listAdminEvents, listAdminPlaces } from '@/features/admin/adminStore'
import { adminButtonClassName } from '@/features/admin/adminStyles'
import { AdminPageHeader } from '@/features/admin/components/AdminListUi'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { EventDto, PlaceDto } from '@/types/api'

interface AdminModuleCard {
  id: string
  title: string
  category: string
  description: string
  icon: LucideIcon
  accentClassName: string
  cardHoverClassName: string
  to: string
  createTo: string
  total: number
  approved: number
  pending: number
  pendingTo: string
}

export function AdminLobbyPage() {
  useDocumentTitle('Painel Administrativo')

  const [places, setPlaces] = useState<PlaceDto[]>([])
  const [events, setEvents] = useState<EventDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        setLoading(true)
        setError(null)
        const [loadedPlaces, loadedEvents] = await Promise.all([
          listAdminPlaces(controller.signal),
          listAdminEvents(controller.signal),
        ])
        if (!active) return
        setPlaces(loadedPlaces)
        setEvents(loadedEvents)
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Falha ao carregar o painel administrativo.')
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

  const modules: AdminModuleCard[] = [
    {
      id: 'places',
      title: 'Locais',
      category: 'Catálogo',
      description: 'Estabelecimentos, pontos turísticos, horários, tags e localização no mapa.',
      icon: MapPin,
      accentClassName:
        'bg-brand-light text-brand group-hover:bg-brand group-hover:text-white',
      cardHoverClassName: 'hover:border-brand/30',
      to: '/admin/locais',
      createTo: '/admin/locais/novo',
      total: places.length,
      approved: places.filter((p) => p.status === 'aprovado').length,
      pending: places.filter((p) => p.status === 'em_revisao').length,
      pendingTo: '/admin/locais?status=em_revisao',
    },
    {
      id: 'events',
      title: 'Eventos',
      category: 'Agenda',
      description: 'Agenda cultural, feiras e shows vinculados a um local ou endereço avulso.',
      icon: Calendar,
      accentClassName:
        'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
      cardHoverClassName: 'hover:border-indigo-300/70',
      to: '/admin/eventos',
      createTo: '/admin/eventos/novo',
      total: events.length,
      approved: events.filter((e) => e.status === 'aprovado').length,
      pending: events.filter((e) => e.status === 'em_revisao').length,
      pendingTo: '/admin/eventos?status=em_revisao',
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        title="Módulos do Sistema"
        subtitle="Selecione um módulo abaixo para gerenciar cadastros, revisões e configurações."
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <section
        aria-label="Módulos administrativos"
        className="grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {modules.map((mod) => {
          const Icon = mod.icon
          return (
            <article
              key={mod.id}
              className={`group flex flex-col justify-between gap-5 rounded-2xl border border-gray-200/70 bg-white p-6 shadow-xs transition-all hover:shadow-md ${mod.cardHoverClassName}`}
            >
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors ${mod.accentClassName}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {mod.category}
                    </span>
                    <h2 className="text-lg font-bold text-gray-900">{mod.title}</h2>
                  </div>
                </div>

                <p className="text-sm text-gray-600">{mod.description}</p>
              </div>

              <div className="mt-auto flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#f6f5fa] p-2 text-center">
                  <div className="rounded-lg py-1.5">
                    <span className="text-[11px] font-medium text-gray-500">Total</span>
                    <p className="text-lg font-extrabold text-gray-900">{loading ? '…' : mod.total}</p>
                  </div>
                  <div className="rounded-lg py-1.5">
                    <span className="text-[11px] font-medium text-gray-500">No ar</span>
                    <p className="text-lg font-extrabold text-emerald-600">
                      {loading ? '…' : mod.approved}
                    </p>
                  </div>
                  {!loading && mod.pending > 0 ? (
                    <Link
                      to={mod.pendingTo}
                      title="Ver itens em revisão"
                      className="rounded-lg bg-amber-50 py-1.5 transition-colors hover:bg-amber-100"
                    >
                      <span className="text-[11px] font-semibold text-amber-700">Revisão</span>
                      <p className="text-lg font-extrabold text-amber-600">{mod.pending}</p>
                    </Link>
                  ) : (
                    <div className="rounded-lg py-1.5">
                      <span className="text-[11px] font-medium text-gray-500">Revisão</span>
                      <p className="text-lg font-extrabold text-gray-400">{loading ? '…' : 0}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
                  <Link to={mod.to} className={adminButtonClassName({ variant: 'primary', size: 'sm' })}>
                    <span>Gerenciar</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={mod.createTo}
                    className={adminButtonClassName({ variant: 'outline', size: 'sm' })}
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    <span>Novo</span>
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-gray-300/80 bg-white/80 px-5 py-4 text-sm text-gray-500">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
            <Layers className="size-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-gray-700">Próximos módulos em expansão</p>
            <p className="text-xs text-gray-500">
              Parceiros, usuários e controle de permissões entrarão nesta grade conforme evoluírem.
            </p>
          </div>
        </div>
        <span className="rounded-xl bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
          Em breve
        </span>
      </div>
    </div>
  )
}
