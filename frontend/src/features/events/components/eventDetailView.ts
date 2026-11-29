import type { Event, EventVenue } from '@/features/events/events'
import type { Tag } from '@/features/tags/tags'
import type { ShareStatus } from '@/hooks/useDetailActions'

/** O que os dois layouts do detalhe do evento (celular e desktop) recebem da página. */
export interface EventDetailViewProps {
  event: Event
  venue: EventVenue
  categoryName: string
  tags: Tag[]
  /** `null` quando o local não tem coordenadas. */
  mapUrl: string | null
  isFavorite: boolean
  shareStatus: ShareStatus
  onToggleFavorite: () => void
  onShare: () => void
  onBack: () => void
  onOpenPhoto: (index: number) => void
}
