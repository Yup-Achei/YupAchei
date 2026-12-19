import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Info, MapPin, Save, Ticket } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { panelClassName } from '@/components/ui/styles'
import {
  getAdminEventById,
  listAdminPlaces,
  saveAdminEvent,
  slugify,
} from '@/features/admin/adminStore'
import { adminButtonClassName } from '@/features/admin/adminStyles'
import { showAdminToast } from '@/features/admin/adminToast'
import {
  AdminFormStepFooter,
  AdminFormTabs,
  type AdminFormTab,
} from '@/features/admin/components/AdminFormParts'
import { AdminPageHeader } from '@/features/admin/components/AdminListUi'
import { EventBasicSection } from '@/features/admin/components/eventFormSections/EventBasicSection'
import { EventDetailsSection } from '@/features/admin/components/eventFormSections/EventDetailsSection'
import { EventLocationSection } from '@/features/admin/components/eventFormSections/EventLocationSection'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import categoriasJson from '@/mocks/categorias.json'
import type { EventDto, PlaceDto } from '@/types/api'

type EventTabId = 'basic' | 'location' | 'details'

const EVENT_TABS: readonly AdminFormTab<EventTabId>[] = [
  { id: 'basic', label: '1. Básico', icon: Info },
  { id: 'location', label: '2. Onde acontece', icon: MapPin },
  { id: 'details', label: '3. Ingresso e Foto', icon: Ticket },
]

const defaultEventCategory =
  categoriasJson.find((c) => c.tipos.includes('evento'))?.id ?? 'cultura'

function createEmptyEvent(): EventDto {
  const now = new Date()
  const plus2h = new Date(now.getTime() + 2 * 60 * 60 * 1000)
  return {
    id: '',
    slug: '',
    isSimulated: false,
    title: '',
    categoryId: defaultEventCategory,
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

  const [places, setPlaces] = useState<PlaceDto[]>([])
  const [form, setForm] = useState<EventDto>(() => createEmptyEvent())
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<EventTabId>('basic')
  const [locationMode, setLocationMode] = useState<'place' | 'free'>('free')
  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [editingSlug, setEditingSlug] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        setLoading(true)
        setNotFound(false)
        setError(null)
        const [loadedPlaces, existing] = await Promise.all([
          listAdminPlaces(controller.signal),
          id ? getAdminEventById(id, controller.signal) : Promise.resolve(null),
        ])
        if (!active) return
        setPlaces(loadedPlaces)
        if (id) {
          if (!existing) {
            setNotFound(true)
            return
          }
          setForm(existing)
          setLocationMode(existing.placeId ? 'place' : 'free')
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Falha ao carregar dados do evento.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
      controller.abort()
    }
  }, [id])

  if (loading) {
    return (
      <div className={`${panelClassName} p-6 text-sm text-gray-500`}>
        Carregando dados do evento...
      </div>
    )
  }

  if (isEditing && notFound) {
    return (
      <div className={`${panelClassName} p-6`}>
        <h1 className="text-xl font-bold text-gray-900">Evento não encontrado</h1>
        <Link
          to="/admin/eventos"
          className={`mt-4 ${adminButtonClassName({ variant: 'primary', size: 'sm' })}`}
        >
          Voltar para eventos
        </Link>
      </div>
    )
  }

  function handleTitleChange(title: string) {
    setForm((prev) => ({ ...prev, title, slug: slugTouched ? prev.slug : slugify(title) }))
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

  async function handleSubmit(event: FormEvent) {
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
    if (new Date(form.endDate).getTime() <= new Date(form.startDate).getTime()) {
      setError('A data de término deve ser posterior à data de início.')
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

    try {
      setSaving(true)
      setError(null)
      const saved = await saveAdminEvent({
        ...form,
        slug: form.slug.trim() || slugify(form.title),
        placeId: locationMode === 'place' ? form.placeId : null,
        freeLocation: locationMode === 'free' ? form.freeLocation : null,
      })

      showAdminToast(isEditing ? `"${saved.title}" atualizado!` : `"${saved.title}" cadastrado!`)
      navigate('/admin/eventos')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar evento.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5">
      <AdminPageHeader
        title={isEditing ? form.title : 'Cadastrar novo evento'}
        subtitle="Preencha as etapas abaixo e salve quando terminar"
        leading={
          <Link
            to="/admin/eventos"
            aria-label="Voltar para eventos"
            className={adminButtonClassName({ variant: 'outline', size: 'sm', iconOnly: true })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        }
        actions={
          <button
            type="submit"
            disabled={saving}
            className={`${adminButtonClassName({ variant: 'primary', size: 'md' })} disabled:opacity-60`}
          >
            <Save className="size-4" aria-hidden="true" />
            <span>{saving ? 'Salvando...' : 'Salvar evento'}</span>
          </button>
        }
      />

      <AdminFormTabs
        tabs={EVENT_TABS}
        activeTab={activeTab}
        onSelect={setActiveTab}
        ariaLabel="Etapas do cadastro de evento"
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {activeTab === 'basic' && (
        <EventBasicSection
          form={form}
          editingSlug={editingSlug}
          onStartEditSlug={() => setEditingSlug(true)}
          onTitleChange={handleTitleChange}
          onSlugChange={(slug) => {
            setSlugTouched(true)
            setForm((prev) => ({ ...prev, slug }))
          }}
          onUpdate={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {activeTab === 'location' && (
        <EventLocationSection
          locationMode={locationMode}
          placeId={form.placeId}
          freeLocation={form.freeLocation}
          places={places}
          onModeChange={handleModeChange}
          onPlaceChange={(placeId) => setForm((prev) => ({ ...prev, placeId }))}
          onFreeLocationChange={(freeLocation) =>
            setForm((prev) => ({ ...prev, freeLocation }))
          }
        />
      )}

      {activeTab === 'details' && (
        <EventDetailsSection
          priceRange={form.priceRange}
          ticketUrl={form.ticketUrl}
          organizer={form.organizer}
          tags={form.tags}
          image={form.image}
          onPriceRangeChange={(priceRange) => setForm((prev) => ({ ...prev, priceRange }))}
          onTicketUrlChange={(ticketUrl) => setForm((prev) => ({ ...prev, ticketUrl }))}
          onOrganizerChange={(organizer) => setForm((prev) => ({ ...prev, organizer }))}
          onToggleTag={toggleTag}
          onImageChange={(image) => setForm((prev) => ({ ...prev, image }))}
        />
      )}

      <AdminFormStepFooter tabs={EVENT_TABS} activeTab={activeTab} onSelect={setActiveTab} />
    </form>
  )
}
