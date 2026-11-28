import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router'

import { formatEventPrice, formatEventSchedule } from '@/features/events/eventFormat'
import type { Event, EventVenue } from '@/features/events/events'

/** Linha de resumo, como o `PlaceMeta`: quando acontece e quanto custa. */
export function EventMeta({ event }: { event: Event }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-600 lg:text-sm">
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-light px-2.5 py-1 text-xs font-bold text-brand">
        <CalendarDays className="size-3.5" aria-hidden="true" />
        {formatEventSchedule(event)}
      </span>
      <span className="inline-flex items-center gap-1 font-bold text-gray-700">
        <Ticket className="size-3.5 text-gray-400" aria-hidden="true" />
        {formatEventPrice(event)}
      </span>
    </div>
  )
}

/** Onde acontece, como o `PlaceAddress`; o local cadastrado vira link para o detalhe dele. */
export function EventVenueLine({ venue }: { venue: EventVenue }) {
  const details = venue.endereco ?? venue.bairro

  return (
    <p className="flex items-start gap-1.5 text-sm text-gray-600">
      <MapPin className="mt-0.5 size-4 shrink-0 text-gray-400" aria-hidden="true" />
      <span>
        {venue.placeId ? (
          <Link
            to={`/local/${venue.placeId}`}
            className="font-semibold text-gray-900 underline decoration-brand/30 underline-offset-2 transition-colors hover:text-brand"
          >
            {venue.nome}
          </Link>
        ) : (
          <span className="font-semibold text-gray-900">{venue.nome}</span>
        )}
        {details && ` · ${details}`}
      </span>
    </p>
  )
}

/** Preço e, quando existe, o link de ingresso (abre em nova aba). */
export function EventTicket({ event }: { event: Event }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-bold text-gray-900 lg:text-lg">Ingresso</h2>
      <p className="text-sm font-semibold text-gray-700">{formatEventPrice(event)}</p>
      {event.linkIngresso && (
        <a
          href={event.linkIngresso}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand text-sm font-bold text-white shadow-md transition-colors hover:bg-brand-hover"
        >
          <Ticket className="size-4" aria-hidden="true" />
          Garantir ingresso
        </a>
      )}
    </section>
  )
}

/** Quando acontece, em destaque (cartão lateral do desktop). */
export function EventSchedule({ event }: { event: Event }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-bold text-gray-900 lg:text-lg">Quando</h2>
      <p className="flex items-start gap-2 text-sm font-semibold text-gray-700">
        <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
        {formatEventSchedule(event)}
      </p>
    </section>
  )
}

export function EventOrganizer({ event }: { event: Event }) {
  return (
    <p className="text-xs text-gray-500">
      Organizado por <strong className="text-gray-700">{event.organizador.nome}</strong>
    </p>
  )
}
