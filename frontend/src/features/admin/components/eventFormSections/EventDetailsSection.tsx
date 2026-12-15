import { panelClassName } from '@/components/ui/styles'
import { adminInputClassName } from '@/features/admin/adminStyles'
import {
  AdminPriceRangeFields,
  AdminTagSelector,
} from '@/features/admin/components/AdminFormParts'
import { ImageUploadField } from '@/features/admin/components/ImageUploadField'
import type { OrganizerDto, PriceRangeDto } from '@/types/api'

interface EventDetailsSectionProps {
  priceRange: PriceRangeDto
  ticketUrl: string | null
  organizer: OrganizerDto | null
  tags: readonly string[]
  image: string
  onPriceRangeChange: (next: PriceRangeDto) => void
  onTicketUrlChange: (next: string) => void
  onOrganizerChange: (next: OrganizerDto) => void
  onToggleTag: (tagId: string) => void
  onImageChange: (next: string) => void
}

export function EventDetailsSection({
  priceRange,
  ticketUrl,
  organizer,
  tags,
  image,
  onPriceRangeChange,
  onTicketUrlChange,
  onOrganizerChange,
  onToggleTag,
  onImageChange,
}: EventDetailsSectionProps) {
  const currentOrganizer: OrganizerDto = organizer ?? {
    name: '',
    publicContact: '',
    isVerified: false,
  }

  return (
    <section className={`${panelClassName} flex flex-col gap-5 p-6`}>
      <div className="flex flex-col gap-4">
        <AdminPriceRangeFields
          value={priceRange}
          freeLabel="Evento gratuito"
          showMaxAmount={false}
          onChange={onPriceRangeChange}
        />

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 sm:max-w-md">
          Link de ingresso
          <input
            type="url"
            value={ticketUrl ?? ''}
            onChange={(e) => onTicketUrlChange(e.target.value)}
            className={adminInputClassName}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Organizador
          <input
            type="text"
            value={currentOrganizer.name}
            onChange={(e) => onOrganizerChange({ ...currentOrganizer, name: e.target.value })}
            className={adminInputClassName}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Contato público
          <input
            type="text"
            value={currentOrganizer.publicContact ?? ''}
            onChange={(e) =>
              onOrganizerChange({ ...currentOrganizer, publicContact: e.target.value })
            }
            className={adminInputClassName}
          />
        </label>

        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={currentOrganizer.isVerified}
            onChange={(e) =>
              onOrganizerChange({ ...currentOrganizer, isVerified: e.target.checked })
            }
            className="size-4 accent-brand"
          />
          Organizador verificado
        </label>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <AdminTagSelector selected={tags} onToggle={onToggleTag} />
      </div>

      <ImageUploadField label="Imagem do evento" value={image} onChange={onImageChange} />
    </section>
  )
}
