import { panelClassName } from '@/components/ui/styles'
import { adminInputClassName, adminTextareaClassName } from '@/features/admin/adminStyles'
import { AdminSlugField } from '@/features/admin/components/AdminFormParts'
import { AdminSelect } from '@/features/admin/components/AdminListUi'
import categoriasJson from '@/mocks/categorias.json'
import type { PlaceDto } from '@/types/api'

const placeCategories = categoriasJson.filter((c) => c.tipos.includes('local'))

interface PlaceBasicSectionProps {
  form: PlaceDto
  editingSlug: boolean
  onStartEditSlug: () => void
  onNameChange: (name: string) => void
  onSlugChange: (slug: string) => void
  onUpdate: (patch: Partial<PlaceDto>) => void
}

export function PlaceBasicSection({
  form,
  editingSlug,
  onStartEditSlug,
  onNameChange,
  onSlugChange,
  onUpdate,
}: PlaceBasicSectionProps) {
  return (
    <section className={`${panelClassName} grid grid-cols-1 gap-4 p-6 md:grid-cols-2`}>
      <div className="flex flex-col gap-1.5 md:col-span-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Nome *
          <input
            type="text"
            value={form.name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ex.: Café da Praça"
            className={adminInputClassName}
          />
        </label>

        <AdminSlugField
          prefix="/local/"
          slug={form.slug}
          placeholder="cafe-da-praca"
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
          {placeCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nome}
            </option>
          ))}
        </AdminSelect>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Tipo
          <AdminSelect
            value={form.kind}
            onChange={(e) => onUpdate({ kind: e.target.value as 'publico' | 'comercial' })}
          >
            <option value="comercial">Comercial</option>
            <option value="publico">Público</option>
          </AdminSelect>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Status
          <AdminSelect
            value={form.status}
            onChange={(e) => onUpdate({ status: e.target.value as 'aprovado' | 'em_revisao' })}
          >
            <option value="em_revisao">Em revisão</option>
            <option value="aprovado">Aprovado (no ar)</option>
          </AdminSelect>
        </label>
      </div>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 md:col-span-2">
        Descrição *
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="Conte o que torna esse lugar especial..."
          className={adminTextareaClassName}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        Indicado por
        <input
          type="text"
          value={form.recommendedBy}
          onChange={(e) => onUpdate({ recommendedBy: e.target.value })}
          className={adminInputClassName}
        />
      </label>

      <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-gray-700">
        <input
          type="checkbox"
          checked={form.isSponsored}
          onChange={(e) => onUpdate({ isSponsored: e.target.checked })}
          className="size-4 accent-brand"
        />
        Local patrocinado
      </label>

      <div className="flex flex-col gap-2 border-t border-gray-100 pt-4 md:col-span-2">
        <span className="text-xs font-semibold text-gray-700">Checklist editorial de verificação</span>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.verification.address}
              onChange={(e) =>
                onUpdate({
                  verification: { ...form.verification, address: e.target.checked },
                })
              }
              className="size-4 accent-brand"
            />
            Endereço verificado
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.verification.schedule}
              onChange={(e) =>
                onUpdate({
                  verification: { ...form.verification, schedule: e.target.checked },
                })
              }
              className="size-4 accent-brand"
            />
            Horários verificados
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.verification.coordinates}
              onChange={(e) =>
                onUpdate({
                  verification: { ...form.verification, coordinates: e.target.checked },
                })
              }
              className="size-4 accent-brand"
            />
            Mapa / coordenadas verificadas
          </label>
        </div>
      </div>
    </section>
  )
}
