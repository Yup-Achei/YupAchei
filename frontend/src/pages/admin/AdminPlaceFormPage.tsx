import { useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, Clock, Image as ImageIcon, Info, MapPin, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'

import { panelClassName } from '@/components/ui/styles'
import { getAdminPlaceById, saveAdminPlace, slugify } from '@/features/admin/adminStore'
import { adminButtonClassName } from '@/features/admin/adminStyles'
import { showAdminToast } from '@/features/admin/adminToast'
import {
  AdminFormStepFooter,
  AdminFormTabs,
  type AdminFormTab,
} from '@/features/admin/components/AdminFormParts'
import { AdminPageHeader } from '@/features/admin/components/AdminListUi'
import { PlaceBasicSection } from '@/features/admin/components/placeFormSections/PlaceBasicSection'
import { PlaceHoursSection } from '@/features/admin/components/placeFormSections/PlaceHoursSection'
import { PlaceLocationSection } from '@/features/admin/components/placeFormSections/PlaceLocationSection'
import { PlaceMediaSection } from '@/features/admin/components/placeFormSections/PlaceMediaSection'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import categoriasJson from '@/mocks/categorias.json'
import type { PlaceDto } from '@/types/api'

type PlaceTabId = 'basic' | 'location' | 'hours' | 'media'

const PLACE_TABS: readonly AdminFormTab<PlaceTabId>[] = [
  { id: 'basic', label: '1. Básico', icon: Info },
  { id: 'location', label: '2. Localização', icon: MapPin },
  { id: 'hours', label: '3. Horários e Preço', icon: Clock },
  { id: 'media', label: '4. Tags e Fotos', icon: ImageIcon },
]

const defaultCategoryId = categoriasJson.find((c) => c.tipos.includes('local'))?.id ?? 'cafeterias'

function createEmptyPlace(): PlaceDto {
  return {
    id: '',
    slug: '',
    name: '',
    categoryId: defaultCategoryId,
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
    verification: { address: false, schedule: false, coordinates: false, sources: [], notes: null },
    updatedAt: new Date().toISOString(),
  }
}

export function AdminPlaceFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  useDocumentTitle(isEditing ? 'Editar Local | Admin' : 'Novo Local | Admin')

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
        <Link
          to="/admin/locais"
          className={`mt-4 ${adminButtonClassName({ variant: 'primary', size: 'sm' })}`}
        >
          Voltar para locais
        </Link>
      </div>
    )
  }

  function handleNameChange(name: string) {
    setForm((prev) => ({ ...prev, name, slug: slugTouched ? prev.slug : slugify(name) }))
  }

  function toggleTag(tagId: string) {
    setForm((prev) => {
      if (prev.tags.includes(tagId)) {
        return { ...prev, tags: prev.tags.filter((t) => t !== tagId) }
      }
      let nextTags = prev.tags
      if (tagId === 'pet-friendly') nextTags = nextTags.filter((t) => t !== 'sem-pets')
      if (tagId === 'sem-pets') nextTags = nextTags.filter((t) => t !== 'pet-friendly')
      return { ...prev, tags: [...nextTags, tagId] }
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
      <AdminPageHeader
        title={isEditing ? form.name : 'Cadastrar novo local'}
        subtitle="Preencha as etapas abaixo e salve quando terminar"
        leading={
          <Link
            to="/admin/locais"
            aria-label="Voltar para locais"
            className={adminButtonClassName({ variant: 'outline', size: 'sm', iconOnly: true })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        }
        actions={
          <button type="submit" className={adminButtonClassName({ variant: 'primary', size: 'md' })}>
            <Save className="size-4" aria-hidden="true" />
            <span>Salvar local</span>
          </button>
        }
      />

      <AdminFormTabs
        tabs={PLACE_TABS}
        activeTab={activeTab}
        onSelect={setActiveTab}
        ariaLabel="Etapas do cadastro de local"
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {activeTab === 'basic' && (
        <PlaceBasicSection
          form={form}
          editingSlug={editingSlug}
          onStartEditSlug={() => setEditingSlug(true)}
          onNameChange={handleNameChange}
          onSlugChange={(slug) => {
            setSlugTouched(true)
            setForm((prev) => ({ ...prev, slug }))
          }}
          onUpdate={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {activeTab === 'location' && (
        <PlaceLocationSection
          address={form.address}
          coordinates={form.coordinates}
          onAddressChange={(address) => setForm((prev) => ({ ...prev, address }))}
          onCoordinatesChange={(coordinates) => setForm((prev) => ({ ...prev, coordinates }))}
        />
      )}

      {activeTab === 'hours' && (
        <PlaceHoursSection
          isOpen24Hours={form.isOpen24Hours}
          openingHours={form.openingHours}
          priceRange={form.priceRange}
          onToggle24Hours={(isOpen24Hours) => setForm((prev) => ({ ...prev, isOpen24Hours }))}
          onOpeningHoursChange={(openingHours) => setForm((prev) => ({ ...prev, openingHours }))}
          onPriceRangeChange={(priceRange) => setForm((prev) => ({ ...prev, priceRange }))}
        />
      )}

      {activeTab === 'media' && (
        <PlaceMediaSection
          tags={form.tags}
          contact={form.contact}
          images={form.images}
          onToggleTag={toggleTag}
          onContactChange={(contact) => setForm((prev) => ({ ...prev, contact }))}
          onImagesChange={(images) => setForm((prev) => ({ ...prev, images }))}
        />
      )}

      <AdminFormStepFooter tabs={PLACE_TABS} activeTab={activeTab} onSelect={setActiveTab} />
    </form>
  )
}
