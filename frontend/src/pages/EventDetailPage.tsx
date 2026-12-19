import { CalendarX } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { NotFoundState } from '@/components/NotFoundState'
import { findCategory } from '@/features/categories/categories'
import { EventDetailDesktop } from '@/features/events/components/EventDetailDesktop'
import { EventDetailMobile } from '@/features/events/components/EventDetailMobile'
import type { EventDetailViewProps } from '@/features/events/components/eventDetailView'
import { getEventVenue } from '@/features/events/events'
import { PhotoViewer } from '@/features/places/components/PhotoViewer'
import { findTag, type Tag } from '@/features/tags/tags'
import { useFavorites } from '@/features/favorites/useFavorites'
import { useEvent, usePlaces } from '@/hooks/useCatalog'
import { useDetailActions } from '@/hooks/useDetailActions'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { buildMapUrl } from '@/lib/mapUrl'

/** Mesmo ponto do `lg` do Tailwind. */
const DESKTOP_QUERY = '(min-width: 1024px)'

export function EventDetailPage() {
  const { id = '' } = useParams()
  const { event, loading } = useEvent(id)
  const places = usePlaces()
  const favorites = useFavorites()
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const { goBack, share, shareStatus } = useDetailActions(event?.titulo ?? '', '/eventos')

  useDocumentTitle(event?.titulo ?? 'Evento não encontrado')

  if (loading) {
    return (
      <div className="py-16 text-center text-sm font-semibold text-gray-500">
        Carregando evento...
      </div>
    )
  }

  if (!event) {
    return (
      <NotFoundState
        icon={CalendarX}
        title="Evento não encontrado"
        message="Esse evento não existe ou já terminou."
        actionLabel="Ver próximos eventos"
        actionTo="/eventos"
      />
    )
  }

  const venue = getEventVenue(event, places)

  const view: EventDetailViewProps = {
    event,
    venue,
    categoryName: findCategory(event.categoriaId)?.nome ?? 'Evento',
    tags: event.tags
      .map((tagId) => findTag(tagId))
      .filter((tag): tag is Tag => tag !== null),
    mapUrl: buildMapUrl(venue.coordenadas),
    isFavorite: favorites.isFavorite('evento', event.id),
    shareStatus,
    onToggleFavorite: () => favorites.toggleFavorite('evento', event.id),
    onShare: share,
    onBack: goBack,
    onOpenPhoto: setPhotoIndex,
  }

  // Um layout de cada vez: o HTML não fica duplicado (nem o mapa carregado duas vezes).
  return (
    <>
      {isDesktop ? <EventDetailDesktop {...view} /> : <EventDetailMobile {...view} />}

      {photoIndex !== null && (
        <PhotoViewer
          photos={[event.imagem]}
          placeName={event.titulo}
          initialIndex={photoIndex}
          onClose={() => setPhotoIndex(null)}
        />
      )}
    </>
  )
}
