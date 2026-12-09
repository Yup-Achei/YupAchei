import { useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Info, MapPin, Save, Ticket } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { buttonClassName, panelClassName } from '@/components/ui/styles'
import {
  getAdminEventById,
  listAdminPlaces,
  saveAdminEvent,
  slugify,
} from '@/features/admin/adminStore'
import { showAdminToast } from '@/features/admin/adminToast'
import { AdminCoordinatePicker } from '@/features/admin/components/AdminCoordinatePicker'
import { ImageUploadField } from '@/features/admin/components/ImageUploadField'
import { listOfficialNeighborhoods } from '@/features/neighborhoods/neighborhoods'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import categoriasJson from '@/mocks/categorias.json'
import tagsJson from '@/mocks/tags.json'
import type { EventDto } from '@/types/api'

const eventCategories = categoriasJson.filter((c) => c.tipos.includes('evento'))

const EVENT_TABS = [
  { id: 'basic', label: '1. Básico', icon: Info },
  { id: 'location', label: '2. Onde acontece', icon: MapPin },
  { id: 'details', label: '3. Ingresso e Foto', icon: Ticket },
] as const

type EventTabId = (typeof EVENT_TABS)[number]['id']

function toDatetimeLocalValue(iso: string): string {
  if (!iso) return ''
  return iso.slice(0, 16)
}

function fromDatetimeLocalValue(local: string): string {
  if (!local) return ''
  return local.length === 16 ? `${local}:00-04:00` : local
}

function createEmptyEvent(): EventDto {
  const now = new Date()
  const plus2h = new Date(now.getTime() + 2 * 60 * 60 * 1000)
  return {
    id: '',
    slug: '',
    isSimulated: false,
    title: '',
    categoryId: eventCategories[0]?.id ?? 'cultura',
    description: '',
    startDate: `${now.toISOString().slice(0, 16)}:00-04:00`,
    endDate: `${plus2h.toISOString().slice(0, 16)}:00-04:00`,
    placeId: null,
    freeLocation: {
      name: '',
      addressText: '',
      neighborhood: '',
      coordinates: { lat: -8.7612, lng: -63.9039 },
    },
    priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
    ticketUrl: '',
    image: '',
    organizer: { name: '', publicContact: '', isVerified: false },
    tags: [],
    isFeatured: false,
    isSponsored: false,
    status: 'em_revisao',
  }
}

export function AdminEventFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  useDocumentTitle(isEditing ? 'Editar Evento | Admin' : 'Novo Evento | Admin')

  const places = useMemo(() => listAdminPlaces(), [])
  const neighborhoods = useMemo(() => listOfficialNeighborhoods(), [])
  const existing = useMemo(() => (id ? getAdminEventById(id) : null), [id])

  const [form, setForm] = useState<EventDto>(() => existing ?? createEmptyEvent())
  const [activeTab, setActiveTab] = useState<EventTabId>('basic')
  const [locationMode, setLocationMode] = useState<'place' | 'free'>(() =>
    existing?.placeId ? 'place' : 'free',
  )
  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [editingSlug, setEditingSlug] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isEditing && !existing) {
    return (
      <div className={`${panelClassName} p-6`}>
        <h1 className="text-xl font-bold text-gray-900">Evento não encontrado</h1>
        <Link to="/admin/eventos" className={`mt-4 ${buttonClassName({ variant: 'primary', size: 'sm' })}`}>
          Voltar para eventos
        </Link>
      </div>
    )
  }

  const currentTabIndex = EVENT_TABS.findIndex((t) => t.id === activeTab)

  function handleTitleChange(title: string) {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : slugify(title),
    }))
  }

  function handleModeChange(mode: 'place' | 'free') {
    setLocationMode(mode)
    if (mode === 'place') {
      setForm((prev) => ({
        ...prev,
        placeId: prev.placeId || places[0]?.id || '',
        freeLocation: null,
      }))
    } else {
      setForm((prev) => ({
        ...prev,
        placeId: null,
        freeLocation: prev.freeLocation ?? {
          name: '',
          addressText: '',
          neighborhood: '',
          coordinates: { lat: -8.7612, lng: -63.9039 },
        },
      }))
    }
  }

  function toggleTag(tagId: string) {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((t) => t !== tagId)
        : [...prev.tags, tagId],
    }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!form.title.trim()) {
      setError('Informe o título do evento.')
      setActiveTab('basic')
      return
    }
    if (!form.description.trim()) {
      setError('Informe a descrição do evento.')
      setActiveTab('basic')
      return
    }
    if (!form.startDate || !form.endDate) {
      setError('Informe as datas de início e término.')
      setActiveTab('basic')
      return
    }
    if (new Date(form.endDate).getTime() < new Date(form.startDate).getTime()) {
      setError('A data de término não pode ser anterior à data de início.')
      setActiveTab('basic')
      return
    }
    if (locationMode === 'place' && !form.placeId) {
      setError('Selecione um local cadastrado para o evento.')
      setActiveTab('location')
      return
    }
    if (locationMode === 'free' && !form.freeLocation?.name.trim()) {
      setError('Informe o nome do local avulso.')
      setActiveTab('location')
      return
    }

    setError(null)
    const saved = saveAdminEvent({
      ...form,
      slug: form.slug.trim() || slugify(form.title),
      placeId: locationMode === 'place' ? form.placeId : null,
      freeLocation:
        locationMode === 'free' && form.freeLocation
          ? {
              ...form.freeLocation,
              name: form.freeLocation.name.trim(),
              addressText: form.freeLocation.addressText?.trim() || null,
              neighborhood: form.freeLocation.neighborhood?.trim() || null,
            }
          : null,
      ticketUrl: form.ticketUrl?.trim() || null,
      organizer: form.organizer?.name.trim()
        ? {
            name: form.organizer.name.trim(),
            publicContact: form.organizer.publicContact?.trim() || null,
            isVerified: form.organizer.isVerified,
          }
        : null,
    })

    showAdminToast(isEditing ? `"${saved.title}" atualizado!` : `"${saved.title}" cadastrado!`)
    navigate('/admin/eventos')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/eventos"
            aria-label="Voltar para eventos"
            className={buttonClassName({ variant: 'outline', size: 'sm', iconOnly: true })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {isEditing ? form.title : 'Cadastrar novo evento'}
            </h1>
            <p className="text-xs text-gray-500">
              Preencha as etapas abaixo e salve quando terminar
            </p>
          </div>
        </div>

        <button type="submit" className={buttonClassName({ variant: 'primary', size: 'md' })}>
          <Save className="size-4" aria-hidden="true" />
          <span>Salvar evento</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Etapas do cadastro de evento"
        className="flex flex-wrap gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-xs"
      >
        {EVENT_TABS.map(({ id: tabId, label, icon: Icon }) => {
          const active = activeTab === tabId
          return (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tabId)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                active
                  ? 'bg-brand text-white shadow-xs'
                  : 'text-gray-600 hover:bg-brand-light hover:text-brand'
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {activeTab === 'basic' && (
        <section className={`${panelClassName} grid grid-cols-1 gap-4 p-6 md:grid-cols-2`}>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Título *
              <input
                type="text"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>

            {!editingSlug ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>
                  Link: <span className="font-mono text-gray-700">/evento/{form.slug || '...'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setEditingSlug(true)}
                  className="font-semibold text-brand hover:underline"
                >
                  Alterar link
                </button>
              </div>
            ) : (
              <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                Endereço amigável (slug)
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }}
                  className="h-10 rounded-xl border border-gray-200 px-3 font-mono text-sm font-normal"
                />
              </label>
            )}
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Categoria
            <select
              value={form.categoryId}
              onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal"
            >
              {eventCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Status
            <select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal"
            >
              <option value="em_revisao">Em revisão</option>
              <option value="aprovado">Aprovado (no ar)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Início *
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(form.startDate)}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, startDate: fromDatetimeLocalValue(e.target.value) }))
              }
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Término *
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(form.endDate)}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, endDate: fromDatetimeLocalValue(e.target.value) }))
              }
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 md:col-span-2">
            Descrição *
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="rounded-xl border border-gray-200 p-3 text-sm font-normal"
            />
          </label>

          <div className="flex flex-wrap gap-6 md:col-span-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                className="size-4 accent-brand"
              />
              Evento em destaque
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={form.isSponsored}
                onChange={(e) => setForm((prev) => ({ ...prev, isSponsored: e.target.checked }))}
                className="size-4 accent-brand"
              />
              Evento patrocinado
            </label>
          </div>
        </section>
      )}

      {activeTab === 'location' && (
        <section className={`${panelClassName} flex flex-col gap-4 p-6`}>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleModeChange('place')}
              className={buttonClassName({
                variant: locationMode === 'place' ? 'primary' : 'outline',
                size: 'sm',
              })}
            >
              Vincular a local cadastrado
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('free')}
              className={buttonClassName({
                variant: locationMode === 'free' ? 'primary' : 'outline',
                size: 'sm',
              })}
            >
              Endereço avulso
            </button>
          </div>

          {locationMode === 'place' ? (
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Local cadastrado
              <select
                value={form.placeId ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, placeId: e.target.value }))}
                className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal"
              >
                <option value="">Selecione um local...</option>
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.address.neighborhood ?? 'Sem bairro'})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  Nome do local avulso *
                  <input
                    type="text"
                    value={form.freeLocation?.name ?? ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        freeLocation: {
                          name: e.target.value,
                          addressText: prev.freeLocation?.addressText ?? '',
                          neighborhood: prev.freeLocation?.neighborhood ?? '',
                          coordinates: prev.freeLocation?.coordinates ?? {
                            lat: -8.7612,
                            lng: -63.9039,
                          },
                        },
                      }))
                    }
                    className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  Endereço resumido
                  <input
                    type="text"
                    value={form.freeLocation?.addressText ?? ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        freeLocation: prev.freeLocation
                          ? { ...prev.freeLocation, addressText: e.target.value }
                          : null,
                      }))
                    }
                    className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  Bairro
                  <select
                    value={form.freeLocation?.neighborhood ?? ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        freeLocation: prev.freeLocation
                          ? { ...prev.freeLocation, neighborhood: e.target.value }
                          : null,
                      }))
                    }
                    className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal"
                  >
                    <option value="">Não informado</option>
                    {neighborhoods.map((n) => (
                      <option key={n.id} value={n.nome}>
                        {n.nome}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {form.freeLocation && (
                <AdminCoordinatePicker
                  value={form.freeLocation.coordinates}
                  onChange={(coordinates) =>
                    setForm((prev) => ({
                      ...prev,
                      freeLocation: prev.freeLocation
                        ? { ...prev.freeLocation, coordinates }
                        : null,
                    }))
                  }
                />
              )}
            </div>
          )}
        </section>
      )}

      {activeTab === 'details' && (
        <section className={`${panelClassName} flex flex-col gap-5 p-6`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={form.priceRange.isFree}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    priceRange: {
                      ...prev.priceRange,
                      isFree: e.target.checked,
                      minAmount: e.target.checked ? 0 : prev.priceRange.minAmount,
                      maxAmount: e.target.checked ? 0 : prev.priceRange.maxAmount,
                    },
                  }))
                }
                className="size-4 accent-brand"
              />
              Evento gratuito
            </label>

            {!form.priceRange.isFree && (
              <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                Valor mínimo (R$)
                <input
                  type="number"
                  min={0}
                  value={form.priceRange.minAmount}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      priceRange: {
                        ...prev.priceRange,
                        minAmount: Number(e.target.value),
                        maxAmount: Number(e.target.value),
                      },
                    }))
                  }
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
                />
              </label>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Link de ingresso
              <input
                type="url"
                value={form.ticketUrl ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, ticketUrl: e.target.value }))}
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Organizador
              <input
                type="text"
                value={form.organizer?.name ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    organizer: {
                      name: e.target.value,
                      publicContact: prev.organizer?.publicContact ?? '',
                      isVerified: prev.organizer?.isVerified ?? false,
                    },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Contato público
              <input
                type="text"
                value={form.organizer?.publicContact ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    organizer: {
                      name: prev.organizer?.name ?? '',
                      publicContact: e.target.value,
                      isVerified: prev.organizer?.isVerified ?? false,
                    },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>

            <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={form.organizer?.isVerified ?? false}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    organizer: {
                      name: prev.organizer?.name ?? '',
                      publicContact: prev.organizer?.publicContact ?? '',
                      isVerified: e.target.checked,
                    },
                  }))
                }
                className="size-4 accent-brand"
              />
              Organizador verificado
            </label>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
            {tagsJson.map((tag) => {
              const active = form.tags.includes(tag.id)
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-brand text-white'
                      : 'border border-gray-200 bg-white text-gray-700 hover:border-brand/40'
                  }`}
                >
                  {tag.nome}
                </button>
              )
            })}
          </div>

          <ImageUploadField
            label="Imagem do evento"
            value={form.image}
            onChange={(image) => setForm((prev) => ({ ...prev, image }))}
          />
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-xs">
        <button
          type="button"
          disabled={currentTabIndex <= 0}
          onClick={() => setActiveTab(EVENT_TABS[currentTabIndex - 1].id)}
          className={`${buttonClassName({ variant: 'outline', size: 'sm' })} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Etapa anterior</span>
        </button>

        {currentTabIndex < EVENT_TABS.length - 1 && (
          <button
            type="button"
            onClick={() => setActiveTab(EVENT_TABS[currentTabIndex + 1].id)}
            className={buttonClassName({ variant: 'soft', size: 'sm' })}
          >
            <span>Próxima etapa</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  )
}
