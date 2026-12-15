import { panelClassName } from '@/components/ui/styles'
import { adminInputClassName } from '@/features/admin/adminStyles'
import { AdminTagSelector } from '@/features/admin/components/AdminFormParts'
import { ImageUploadField } from '@/features/admin/components/ImageUploadField'
import type { ContactDto, PlaceImagesDto } from '@/types/api'

interface PlaceMediaSectionProps {
  tags: readonly string[]
  contact: ContactDto
  images: PlaceImagesDto
  onToggleTag: (tagId: string) => void
  onContactChange: (next: ContactDto) => void
  onImagesChange: (next: PlaceImagesDto) => void
}

export function PlaceMediaSection({
  tags,
  contact,
  images,
  onToggleTag,
  onContactChange,
  onImagesChange,
}: PlaceMediaSectionProps) {
  return (
    <section className={`${panelClassName} flex flex-col gap-5 p-6`}>
      <AdminTagSelector
        selected={tags}
        onToggle={onToggleTag}
        hint='Características do ambiente (não é possível marcar "Pet friendly" e "Não aceita pets" ao mesmo tempo)'
      />

      <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Instagram
          <input
            type="text"
            value={contact.instagram ?? ''}
            onChange={(e) => onContactChange({ ...contact, instagram: e.target.value })}
            placeholder="@perfil"
            className={adminInputClassName}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          WhatsApp
          <input
            type="text"
            value={contact.whatsApp ?? ''}
            onChange={(e) => onContactChange({ ...contact, whatsApp: e.target.value })}
            className={adminInputClassName}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Site
          <input
            type="url"
            value={contact.website ?? ''}
            onChange={(e) => onContactChange({ ...contact, website: e.target.value })}
            className={adminInputClassName}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-6 border-t border-gray-100 pt-4">
        <ImageUploadField
          label="Foto principal"
          value={images.main}
          onChange={(main) => onImagesChange({ ...images, main })}
        />
        <ImageUploadField
          multiple
          label="Galeria de fotos"
          values={images.gallery}
          onChange={(gallery) => onImagesChange({ ...images, gallery })}
        />
      </div>
    </section>
  )
}
