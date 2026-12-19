import { Calendar, MapPin } from 'lucide-react'
import { Link } from 'react-router'

import { FadeInImage } from '@/components/ui/FadeInImage'
import { listCardClassName } from '@/components/ui/styles'
import { findCategory } from '@/features/categories/categories'
import { FavoriteCardButton } from '@/features/favorites/components/FavoriteCardButton'
import { formatEventPrice, formatEventShortDateTime } from '@/features/events/eventFormat'
import { getEventLocationInfo, type Event } from '@/features/events/events'
import type { Place } from '@/features/places/places'

interface EventCardProps {
  event: Event
  places?: readonly Place[]
}

export function EventCard({ event, places }: EventCardProps) {
  const location = getEventLocationInfo(event, places)
  const locationLabel = location.bairro ?? location.nome
  const categoryName = findCategory(event.categoriaId)?.nome ?? 'Evento'
  const priceLabel = formatEventPrice(event)

  return (
    <Link
      to={`/evento/${event.id}`}
      aria-label={event.titulo}
      className={`${listCardClassName} animate-fade-up`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        <FadeInImage
          src={event.imagem}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover group-hover:scale-105"
        />

        {/* Categoria no canto superior esquerdo */}
        <div className="absolute top-2.5 left-2.5">
          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand shadow-xs backdrop-blur-xs">
            {categoryName}
          </span>
        </div>

        {/* Botão de salvar no canto superior direito */}
        <FavoriteCardButton tipo="evento" id={event.id} />

        {/* Preço no canto inferior esquerdo */}
        <div className="absolute bottom-2.5 left-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-gray-800 shadow-xs backdrop-blur-xs">
            <span
              className={`size-2 rounded-full ${event.preco.gratuito ? 'bg-emerald-500' : 'bg-brand'}`}
              aria-hidden="true"
            />
            {priceLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-brand">
            {event.titulo}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">
            {event.descricao}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-xs text-gray-500">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin
              className="size-3.5 shrink-0 text-gray-400"
              aria-hidden="true"
            />
            <span className="truncate">{locationLabel}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Calendar
              className="size-3.5 shrink-0 text-gray-400"
              aria-hidden="true"
            />
            <span className="truncate">{formatEventShortDateTime(event.inicio)}</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
