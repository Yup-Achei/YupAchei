import {
  DetailBackButton,
  DetailDesktopHeader,
  detailCard,
  LinkCopiedNotice,
} from '@/components/detail/DetailParts'
import { sectionTitleClassName } from '@/components/ui/styles'
import {
  EventMeta,
  EventOrganizer,
  EventSchedule,
  EventTicket,
  EventVenueLine,
} from '@/features/events/components/EventDetailInfo'
import type { EventDetailViewProps } from '@/features/events/components/eventDetailView'
import { LazyPlaceMap } from '@/features/places/components/LazyPlaceMap'
import { PlaceTagList } from '@/features/places/components/PlaceTagList'

export function EventDetailDesktop({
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
    <article className="flex flex-col gap-5">
      <DetailBackButton onBack={onBack} />

      <DetailDesktopHeader
        categoryName={categoryName}
        title={event.titulo}
        meta={<EventMeta event={event} />}
        mapUrl={mapUrl}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onShare={onShare}
      />

      <LinkCopiedNotice show={linkCopied} />

      {/* Evento tem uma foto só: ocupa o topo inteiro, como o mosaico do local sem galeria. */}
      <section aria-label="Foto" className="relative isolate h-96 overflow-hidden rounded-3xl">
        <button
          type="button"
          aria-label="Ampliar a foto principal"
          onClick={() => onOpenPhoto(0)}
          className="size-full cursor-zoom-in overflow-hidden bg-gray-100 transition-opacity hover:opacity-90 focus-visible:ring-4 focus-visible:ring-brand focus-visible:outline-none focus-visible:ring-inset"
        >
          <img src={event.imagem} alt="" fetchPriority="high" className="size-full object-cover" />
        </button>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
        <div className="flex flex-col gap-6">
          <EventVenueLine venue={venue} />
          <p className="max-w-prose text-base leading-relaxed text-gray-600">
            {event.descricao}
          </p>
          <PlaceTagList tags={tags} label="Características do evento" />

          {venue.coordenadas && (
            <section className="flex flex-col gap-3">
              <h2 className={sectionTitleClassName}>Como chegar</h2>
              <LazyPlaceMap
                coordenadas={venue.coordenadas}
                label={`Mapa de ${venue.nome}`}
                className="h-80"
              />
            </section>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className={detailCard}>
            <EventSchedule event={event} />
          </div>
          <div className={`${detailCard} flex flex-col gap-3`}>
            <EventTicket event={event} />
            <EventOrganizer event={event} />
          </div>
        </div>
      </div>
    </article>
  )
}
