import { Calendar, Heart, MapPin } from 'lucide-react'
import { Link } from 'react-router'

import { findCategory } from '@/features/categories/categories'
import { getEventLocationInfo, type Event } from '@/features/events/events'

interface EventCardProps {
  event: Event
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Porto_Velho',
  day: '2-digit',
  month: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Porto_Velho',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function formatEventDateTime(iso: string): string {
  const date = new Date(iso)
  return `${dateFormatter.format(date)} · ${timeFormatter.format(date)}`
}

function formatPriceLabel(event: Event): string {
  if (event.preco.gratuito) {
    return 'Gratuito'
  }

  if (event.preco.valorMinimo !== null) {
    return `A partir de R$ ${event.preco.valorMinimo}`
  }

  return 'Ingresso'
}

export function EventCard({ event }: EventCardProps) {
  const location = getEventLocationInfo(event)
  const locationLabel = location.bairro ?? location.nome
  const categoryName = findCategory(event.categoriaId)?.nome ?? 'Evento'
  const priceLabel = formatPriceLabel(event)

  return (
    <Link
      to={`/evento/${event.id}`}
      aria-label={event.titulo}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        <img
          src={event.imagem}
          alt=""
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Categoria no canto superior esquerdo */}
        <div className="absolute top-2.5 left-2.5">
          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand shadow-xs backdrop-blur-xs">
            {categoryName}
          </span>
        </div>

        {/* Botão de salvar no canto superior direito */}
        <div className="absolute top-2.5 right-2.5">
          <button
            type="button"
            aria-label="Salvar favorito"
            onClick={(clickEvent) => {
              clickEvent.preventDefault()
              clickEvent.stopPropagation()
            }}
            className="flex size-7 items-center justify-center rounded-full bg-white/90 text-gray-500 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-brand"
          >
            <Heart className="size-3.5" aria-hidden="true" />
          </button>
        </div>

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
            <span className="truncate">{formatEventDateTime(event.inicio)}</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
