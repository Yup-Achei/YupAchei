import { panelClassName } from '@/components/ui/styles'
import { adminInputClassName, adminTextareaClassName } from '@/features/admin/adminStyles'
import { AdminSlugField } from '@/features/admin/components/AdminFormParts'
import { AdminSelect } from '@/features/admin/components/AdminListUi'
import categoriasJson from '@/mocks/categorias.json'
import type { EventDto } from '@/types/api'

const eventCategories = categoriasJson.filter((c) => c.tipos.includes('evento'))

function toDatetimeLocalValue(iso: string): string {
  return iso ? iso.slice(0, 16) : ''
}

function fromDatetimeLocalValue(local: string): string {
  if (!local) return ''
  return local.length === 16 ? `${local}:00-04:00` : local
}

interface EventBasicSectionProps {
  form: EventDto
  editingSlug: boolean
  onStartEditSlug: () => void
  onTitleChange: (title: string) => void
  onSlugChange: (slug: string) => void
  onUpdate: (patch: Partial<EventDto>) => void
}

export function EventBasicSection({
  form,
  editingSlug,
  onStartEditSlug,
  onTitleChange,
  onSlugChange,
  onUpdate,
}: EventBasicSectionProps) {
  return (
    <section className={`${panelClassName} grid grid-cols-1 gap-4 p-6 md:grid-cols-2`}>
      <div className="flex flex-col gap-1.5 md:col-span-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Título *
          <input
            type="text"
            value={form.title}
            onChange={(e) => onTitleChange(e.target.value)}
            className={adminInputClassName}
          />
        </label>

        <AdminSlugField
          prefix="/evento/"
          slug={form.slug}
          editing={editingSlug}
          onStartEditing={onStartEditSlug}
          onChange={onSlugChange}
        />
      </div>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        Categoria
        <AdminSelect
          value={form.categoryId}
          onChange={(e) => onUpdate({ categoryId: e.target.value })}
        >
          {eventCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nome}
            </option>
          ))}
        </AdminSelect>
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        Status
        <AdminSelect
          value={form.status}
          onChange={(e) => onUpdate({ status: e.target.value })}
        >
          <option value="em_revisao">Em revisão</option>
          <option value="aprovado">Aprovado (no ar)</option>
        </AdminSelect>
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        Início *
        <input
          type="datetime-local"
          value={toDatetimeLocalValue(form.startDate)}
          onChange={(e) => onUpdate({ startDate: fromDatetimeLocalValue(e.target.value) })}
          className={adminInputClassName}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        Término *
        <input
          type="datetime-local"
          value={toDatetimeLocalValue(form.endDate)}
          onChange={(e) => onUpdate({ endDate: fromDatetimeLocalValue(e.target.value) })}
          className={adminInputClassName}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 md:col-span-2">
        Descrição *
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          className={adminTextareaClassName}
        />
      </label>

      <div className="flex flex-wrap gap-6 md:col-span-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => onUpdate({ isFeatured: e.target.checked })}
            className="size-4 accent-brand"
          />
          Evento em destaque
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={form.isSponsored}
            onChange={(e) => onUpdate({ isSponsored: e.target.checked })}
            className="size-4 accent-brand"
          />
          Evento patrocinado
        </label>
      </div>
    </section>
  )
}
