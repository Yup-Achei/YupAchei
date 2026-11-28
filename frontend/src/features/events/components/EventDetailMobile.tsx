import {
  DetailFavoriteButton,
  DetailMapLink,
  DetailMobileCard,
  DetailMobileHero,
  LinkCopiedNotice,
} from '@/components/detail/DetailParts'
import {
  EventMeta,
  EventOrganizer,
  EventTicket,
  EventVenueLine,
} from '@/features/events/components/EventDetailInfo'
import type { EventDetailViewProps } from '@/features/events/components/eventDetailView'
import { LazyPlaceMap } from '@/features/places/components/LazyPlaceMap'
import { PlaceTagList } from '@/features/places/components/PlaceTagList'

export function EventDetailMobile({
  event,
  venue,
  categoryName,
  tags,
  mapUrl,
  isFavorite,
  linkCopied,
  onToggleFavorite,
  onShare,
  onBack,
  onOpenPhoto,
}: EventDetailViewProps) {
  return (
    <article className="flex flex-col">
      <DetailMobileHero
        image={event.imagem}
        categoryName={categoryName}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onShare={onShare}
        onBack={onBack}
        onOpenPhoto={onOpenPhoto}
      />

      <DetailMobileCard>
        <LinkCopiedNotice show={linkCopied} />

        <section className="flex flex-col gap-3">
          <h1 className="text-xl leading-tight font-extrabold text-gray-900 sm:text-2xl">
            {event.titulo}
          </h1>
          <EventMeta event={event} />
          <EventVenueLine venue={venue} />
          <p className="text-sm leading-relaxed text-gray-600">{event.descricao}</p>
          <PlaceTagList tags={tags} label="Características do evento" />
        </section>

        {venue.coordenadas && mapUrl && (
          <section aria-label="Localização" className="flex flex-col gap-3">
            <LazyPlaceMap
              coordenadas={venue.coordenadas}
              label={`Mapa de ${venue.nome}`}
              className="h-44 sm:h-56"
            />
            <DetailMapLink mapUrl={mapUrl} />
          </section>
        )}

        <EventTicket event={event} />

        <EventOrganizer event={event} />

        <DetailFavoriteButton isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
      </DetailMobileCard>
    </article>
  )
}
