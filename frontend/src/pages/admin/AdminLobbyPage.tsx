import { ArrowRight, Calendar, Layers, MapPin, Plus, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import { buttonClassName, cardClassName } from '@/components/ui/styles'
import { listAdminEvents, listAdminPlaces } from '@/features/admin/adminStore'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

interface AdminModuleCard {
  id: string
  title: string
  category: string
  description: string
  icon: LucideIcon
  to: string
  createTo: string
  total: number
  approved: number
  pending: number
  pendingTo: string
}

export function AdminLobbyPage() {
  useDocumentTitle('Painel Administrativo')

  const places = listAdminPlaces()
  const events = listAdminEvents()

  const modules: AdminModuleCard[] = [
    {
      id: 'places',
      title: 'Locais',
      category: 'Catálogo',
      description: 'Estabelecimentos, pontos turísticos, horários, tags e localização no mapa.',
      icon: MapPin,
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
      category: 'Catálogo',
      description: 'Agenda cultural, feiras e shows vinculados a um local ou endereço avulso.',
      icon: Calendar,
      to: '/admin/eventos',
      createTo: '/admin/eventos/novo',
      total: events.length,
      approved: events.filter((e) => e.status === 'aprovado').length,
      pending: events.filter((e) => e.status === 'em_revisao').length,
      pendingTo: '/admin/eventos?status=em_revisao',
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Módulos do Sistema
        </h1>
        <p className="text-sm text-gray-500">
          Selecione um módulo abaixo para gerenciar cadastros, revisões e configurações.
        </p>
      </div>

      <section
        aria-label="Módulos administrativos"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {modules.map((mod) => {
          const Icon = mod.icon
          return (
            <article
              key={mod.id}
              className={`${cardClassName} flex flex-col justify-between gap-5 p-6 transition-shadow hover:shadow-md`}
            >
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-light text-brand">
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

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-gray-50/90 p-2 text-center">
                  <div className="rounded-xl py-1.5">
                    <span className="text-[11px] font-medium text-gray-500">Total</span>
                    <p className="text-lg font-extrabold text-gray-900">{mod.total}</p>
                  </div>
                  <div className="rounded-xl py-1.5">
                    <span className="text-[11px] font-medium text-gray-500">No ar</span>
                    <p className="text-lg font-extrabold text-emerald-600">{mod.approved}</p>
                  </div>
                  {mod.pending > 0 ? (
                    <Link
                      to={mod.pendingTo}
                      title="Ver itens em revisão"
                      className="rounded-xl bg-amber-50/80 py-1.5 transition-colors hover:bg-amber-100"
                    >
                      <span className="text-[11px] font-semibold text-amber-700">Revisão</span>
                      <p className="text-lg font-extrabold text-amber-600">{mod.pending}</p>
                    </Link>
                  ) : (
                    <div className="rounded-xl py-1.5">
                      <span className="text-[11px] font-medium text-gray-500">Revisão</span>
                      <p className="text-lg font-extrabold text-gray-400">0</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
                <Link to={mod.to} className={buttonClassName({ variant: 'primary', size: 'sm' })}>
                  <span>Gerenciar</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to={mod.createTo}
                  className={buttonClassName({ variant: 'outline', size: 'sm' })}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Novo</span>
                </Link>
              </div>
            </article>
          )
        })}

        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-gray-200 bg-white/60 p-6 text-gray-500">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Layers className="size-5" aria-hidden="true" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  Expansão
                </span>
                <h2 className="text-lg font-bold text-gray-700">Novos módulos</h2>
              </div>
            </div>
            <p className="text-sm text-gray-500">
              Espaço reservado para os próximos cadastros e ferramentas administrativas da equipe,
              como parceiros, usuários e permissões.
            </p>
          </div>

          <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
            Em breve
          </span>
        </article>
      </section>
    </div>
  )
}
