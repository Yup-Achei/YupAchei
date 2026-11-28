import type { Place } from '@/features/places/places'
import type { Tag } from '@/features/tags/tags'

/** O que os dois layouts do detalhe (celular e desktop) recebem da página. */
export interface PlaceDetailViewProps {
  place: Place
  categoryName: string
  tags: Tag[]
  mapUrl: string | null
  isFavorite: boolean
  linkCopied: boolean
  onToggleFavorite: () => void
  onShare: () => void
  onBack: () => void
  /** 0 é a foto principal; da 1 em diante, a galeria. */
  onOpenPhoto: (index: number) => void
}
