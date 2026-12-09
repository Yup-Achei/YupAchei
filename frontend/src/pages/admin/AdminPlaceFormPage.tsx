import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Image as ImageIcon,
  Info,
  MapPin,
  Save,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { buttonClassName, panelClassName } from '@/components/ui/styles'
import { getAdminPlaceById, saveAdminPlace, slugify } from '@/features/admin/adminStore'
import { showAdminToast } from '@/features/admin/adminToast'
import { AdminCoordinatePicker } from '@/features/admin/components/AdminCoordinatePicker'
import { ImageUploadField } from '@/features/admin/components/ImageUploadField'
import { listOfficialNeighborhoods } from '@/features/neighborhoods/neighborhoods'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import categoriasJson from '@/mocks/categorias.json'
import tagsJson from '@/mocks/tags.json'
import type { OpeningHoursDto, PlaceDto } from '@/types/api'

const placeCategories = categoriasJson.filter((c) => c.tipos.includes('local'))
const WEEKDAYS: { id: string; label: string }[] = [
  { id: 'seg', label: 'Segunda' },
  { id: 'ter', label: 'Terça' },
  { id: 'qua', label: 'Quarta' },
  { id: 'qui', label: 'Quinta' },
  { id: 'sex', label: 'Sexta' },
  { id: 'sab', label: 'Sábado' },
  { id: 'dom', label: 'Domingo' },
]

const PLACE_TABS = [
  { id: 'basic', label: '1. Básico', icon: Info },
  { id: 'location', label: '2. Localização', icon: MapPin },
  { id: 'hours', label: '3. Horários e Preço', icon: Clock },
  { id: 'media', label: '4. Tags e Fotos', icon: ImageIcon },
] as const

type PlaceTabId = (typeof PLACE_TABS)[number]['id']

function createEmptyPlace(): PlaceDto {
  return {
    id: '',
    slug: '',
    name: '',
    categoryId: placeCategories[0]?.id ?? 'cafeterias',
    kind: 'comercial',
    description: '',
    address: {
      street: '',
      number: 's/n',
      neighborhood: '',
      city: 'Porto Velho',
      state: 'RO',
      zipCode: '',
    },
    coordinates: { lat: -8.7612, lng: -63.9039 },
    priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
    isOpen24Hours: false,
    isOpenNow: false,
    openingHours: [],
    notes: '',
    tags: [],
    contact: { instagram: '', whatsApp: '', phone: '', email: '', website: '' },
    images: { main: '', gallery: [] },
    rating: { average: 0, total: 0 },
    partnerReviews: [],
    recommendedBy: 'Equipe Yup Achei',
    isSponsored: false,
    status: 'em_revisao',
    verification: {
      address: false,
      schedule: false,
      coordinates: false,
      sources: [],
      notes: null,
    },
    updatedAt: new Date().toISOString(),
  }
}

export function AdminPlaceFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  useDocumentTitle(isEditing ? 'Editar Local | Admin' : 'Novo Local | Admin')

  const neighborhoods = useMemo(() => listOfficialNeighborhoods(), [])
  const existing = useMemo(() => (id ? getAdminPlaceById(id) : null), [id])

  const [form, setForm] = useState<PlaceDto>(() => existing ?? createEmptyPlace())
  const [activeTab, setActiveTab] = useState<PlaceTabId>('basic')
  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [editingSlug, setEditingSlug] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isEditing && !existing) {
    return (
      <div className={`${panelClassName} p-6`}>
        <h1 className="text-xl font-bold text-gray-900">Local não encontrado</h1>
        <p className="mt-1 text-sm text-gray-600">
          O local solicitado não existe no catálogo administrativo.
        </p>
        <Link to="/admin/locais" className={`mt-4 ${buttonClassName({ variant: 'primary', size: 'sm' })}`}>
          Voltar para locais
        </Link>
      </div>
    )
  }

  const currentTabIndex = PLACE_TABS.findIndex((t) => t.id === activeTab)

  function handleNameChange(name: string) {
    setForm((prev) => ({
      ...prev,
      name,
      slug: slugTouched ? prev.slug : slugify(name),
    }))
  }

  function toggleTag(tagId: string) {
    setForm((prev) => {
      const exists = prev.tags.includes(tagId)
      if (exists) {
        return { ...prev, tags: prev.tags.filter((t) => t !== tagId) }
      }
      let nextTags = prev.tags
      if (tagId === 'pet-friendly') {
        nextTags = nextTags.filter((t) => t !== 'sem-pets')
      } else if (tagId === 'sem-pets') {
        nextTags = nextTags.filter((t) => t !== 'pet-friendly')
      }
      return { ...prev, tags: [...nextTags, tagId] }
    })
  }

  function getHoursForDay(day: string): OpeningHoursDto | undefined {
    return form.openingHours.find((h) => h.day === day)
  }

  function toggleDayHours(day: string, enabled: boolean) {
    setForm((prev) => {
      if (!enabled) {
        return { ...prev, openingHours: prev.openingHours.filter((h) => h.day !== day) }
      }
      return {
        ...prev,
        openingHours: [...prev.openingHours, { day, open: '08:00', close: '18:00' }],
      }
    })
  }

  function updateDayHours(day: string, field: 'open' | 'close', value: string) {
    setForm((prev) => ({
      ...prev,
      openingHours: prev.openingHours.map((h) => (h.day === day ? { ...h, [field]: value } : h)),
    }))
  }

  function applyWeekdaysShortcut() {
    const reference = form.openingHours[0] ?? { open: '08:00', close: '18:00' }
    const businessDays = ['seg', 'ter', 'qua', 'qui', 'sex']
    setForm((prev) => {
      const weekend = prev.openingHours.filter((h) => h.day === 'sab' || h.day === 'dom')
      const weekdays = businessDays.map((day) => ({
        day,
        open: reference.open,
        close: reference.close,
      }))
      return { ...prev, openingHours: [...weekdays, ...weekend] }
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Informe o nome do local.')
      setActiveTab('basic')
      return
    }
    if (!form.description.trim()) {
      setError('Informe uma descrição para o local.')
      setActiveTab('basic')
      return
    }
    if (form.tags.includes('pet-friendly') && form.tags.includes('sem-pets')) {
      setError('Não é possível marcar "Pet friendly" e "Não aceita pets" juntos.')
      setActiveTab('media')
      return
    }
    if (!form.priceRange.isFree && form.priceRange.maxAmount < form.priceRange.minAmount) {
      setError('O valor máximo não pode ser menor que o valor mínimo.')
      setActiveTab('hours')
      return
    }

    setError(null)
    const saved = saveAdminPlace({
      ...form,
      slug: form.slug.trim() || slugify(form.name),
      address: {
        ...form.address,
        street: form.address.street?.trim() || null,
        neighborhood: form.address.neighborhood?.trim() || null,
        zipCode: form.address.zipCode?.trim() || null,
      },
      contact: {
        instagram: form.contact.instagram?.trim() || null,
        whatsApp: form.contact.whatsApp?.trim() || null,
        phone: form.contact.phone?.trim() || null,
        email: form.contact.email?.trim() || null,
        website: form.contact.website?.trim() || null,
      },
      notes: form.notes?.trim() || null,
    })

    showAdminToast(isEditing ? `"${saved.name}" atualizado!` : `"${saved.name}" cadastrado!`)
    navigate('/admin/locais')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/locais"
            aria-label="Voltar para locais"
            className={buttonClassName({ variant: 'outline', size: 'sm', iconOnly: true })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {isEditing ? form.name : 'Cadastrar novo local'}
            </h1>
            <p className="text-xs text-gray-500">
              Preencha as etapas abaixo e salve quando terminar
            </p>
          </div>
        </div>

        <button type="submit" className={buttonClassName({ variant: 'primary', size: 'md' })}>
          <Save className="size-4" aria-hidden="true" />
          <span>Salvar local</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Etapas do cadastro de local"
        className="flex flex-wrap gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-xs"
      >
        {PLACE_TABS.map(({ id: tabId, label, icon: Icon }) => {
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
              Nome *
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex.: Café da Praça"
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>

            {!editingSlug ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>
                  Link: <span className="font-mono text-gray-700">/local/{form.slug || '...'}</span>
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
                  placeholder="cafe-da-praca"
                  className="h-10 rounded-xl border border-gray-200 px-3 font-mono text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </label>
            )}
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Categoria
            <select
              value={form.categoryId}
              onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            >
              {placeCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Tipo
              <select
                value={form.kind}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, kind: e.target.value as 'publico' | 'comercial' }))
                }
                className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              >
                <option value="comercial">Comercial</option>
                <option value="publico">Público</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Status
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as 'aprovado' | 'em_revisao',
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              >
                <option value="em_revisao">Em revisão</option>
                <option value="aprovado">Aprovado (no ar)</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 md:col-span-2">
            Descrição *
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Conte o que torna esse lugar especial..."
              className="rounded-xl border border-gray-200 p-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
            Indicado por
            <input
              type="text"
              value={form.recommendedBy}
              onChange={(e) => setForm((prev) => ({ ...prev, recommendedBy: e.target.value }))}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </label>

          <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.isSponsored}
              onChange={(e) => setForm((prev) => ({ ...prev, isSponsored: e.target.checked }))}
              className="size-4 accent-brand"
            />
            Local patrocinado
          </label>
        </section>
      )}

      {activeTab === 'location' && (
        <section className={`${panelClassName} flex flex-col gap-4 p-6`}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 md:col-span-2">
              Logradouro
              <input
                type="text"
                value={form.address.street ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    address: { ...prev.address, street: e.target.value },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Número
              <input
                type="text"
                value={form.address.number}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    address: { ...prev.address, number: e.target.value },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Bairro
              <select
                value={form.address.neighborhood ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    address: { ...prev.address, neighborhood: e.target.value },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              >
                <option value="">Não informado</option>
                {neighborhoods.map((n) => (
                  <option key={n.id} value={n.nome}>
                    {n.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              CEP
              <input
                type="text"
                value={form.address.zipCode ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    address: { ...prev.address, zipCode: e.target.value },
                  }))
                }
                placeholder="76800-000"
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>
          </div>

          <AdminCoordinatePicker
            value={form.coordinates}
            onChange={(coordinates) => setForm((prev) => ({ ...prev, coordinates }))}
          />
        </section>
      )}

      {activeTab === 'hours' && (
        <section className={`${panelClassName} flex flex-col gap-4 p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <input
                type="checkbox"
                checked={form.isOpen24Hours}
                onChange={(e) => setForm((prev) => ({ ...prev, isOpen24Hours: e.target.checked }))}
                className="size-4 accent-brand"
              />
              Aberto 24 horas
            </label>

            {!form.isOpen24Hours && (
              <button
                type="button"
                onClick={applyWeekdaysShortcut}
                className={buttonClassName({ variant: 'soft', size: 'sm' })}
              >
                Aplicar Seg–Sex
              </button>
            )}
          </div>

          {!form.isOpen24Hours && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WEEKDAYS.map((day) => {
                const entry = getHoursForDay(day.id)
                return (
                  <div
                    key={day.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
                  >
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-800">
                      <input
                        type="checkbox"
                        checked={Boolean(entry)}
                        onChange={(e) => toggleDayHours(day.id, e.target.checked)}
                        className="size-4 accent-brand"
                      />
                      {day.label}
                    </label>

                    {entry && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <input
                          type="time"
                          value={entry.open}
                          aria-label={`${day.label} abertura`}
                          onChange={(e) => updateDayHours(day.id, 'open', e.target.value)}
                          className="rounded-lg border border-gray-200 bg-white px-2 py-1"
                        />
                        <span>às</span>
                        <input
                          type="time"
                          value={entry.close}
                          aria-label={`${day.label} fechamento`}
                          onChange={(e) => updateDayHours(day.id, 'close', e.target.value)}
                          className="rounded-lg border border-gray-200 bg-white px-2 py-1"
                        />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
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
              Entrada / consumo gratuito
            </label>

            {!form.priceRange.isFree && (
              <>
                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  Valor mínimo (R$)
                  <input
                    type="number"
                    min={0}
                    value={form.priceRange.minAmount}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        priceRange: { ...prev.priceRange, minAmount: Number(e.target.value) },
                      }))
                    }
                    className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
                  Valor máximo (R$)
                  <input
                    type="number"
                    min={0}
                    value={form.priceRange.maxAmount}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        priceRange: { ...prev.priceRange, maxAmount: Number(e.target.value) },
                      }))
                    }
                    className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
                  />
                </label>
              </>
            )}
          </div>
        </section>
      )}

      {activeTab === 'media' && (
        <section className={`${panelClassName} flex flex-col gap-5 p-6`}>
          <div>
            <p className="mb-2 text-xs font-semibold text-gray-700">
              Características do ambiente (não é possível marcar &quot;Pet friendly&quot; e
              &quot;Não aceita pets&quot; ao mesmo tempo)
            </p>
            <div className="flex flex-wrap gap-2">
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
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Instagram
              <input
                type="text"
                value={form.contact.instagram ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, instagram: e.target.value },
                  }))
                }
                placeholder="@perfil"
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              WhatsApp
              <input
                type="text"
                value={form.contact.whatsApp ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, whatsApp: e.target.value },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Site
              <input
                type="url"
                value={form.contact.website ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, website: e.target.value },
                  }))
                }
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-normal"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-gray-100 pt-4">
            <ImageUploadField
              label="Foto principal"
              value={form.images.main}
              onChange={(main) =>
                setForm((prev) => ({ ...prev, images: { ...prev.images, main } }))
              }
            />
            <ImageUploadField
              multiple
              label="Galeria de fotos"
              values={form.images.gallery}
              onChange={(gallery) =>
                setForm((prev) => ({ ...prev, images: { ...prev.images, gallery } }))
              }
            />
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-xs">
        <button
          type="button"
          disabled={currentTabIndex <= 0}
          onClick={() => setActiveTab(PLACE_TABS[currentTabIndex - 1].id)}
          className={`${buttonClassName({ variant: 'outline', size: 'sm' })} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Etapa anterior</span>
        </button>

        {currentTabIndex < PLACE_TABS.length - 1 && (
          <button
            type="button"
            onClick={() => setActiveTab(PLACE_TABS[currentTabIndex + 1].id)}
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
