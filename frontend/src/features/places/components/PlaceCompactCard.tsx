import { Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router'

import { FadeInImage } from '@/components/ui/FadeInImage'
import { cardClassName } from '@/components/ui/styles'
import { findCategory } from '@/features/categories/categories'
import { FavoriteCardButton } from '@/features/favorites/components/FavoriteCardButton'
import { getPlaceOpenStatus } from '@/features/places/openingStatus'
import type { Place } from '@/features/places/places'

interface PlaceCompactCardProps {
  place: Place
  /** Destacado porque o pin dele foi tocado no mapa. */
  selected?: boolean
}

/** Card horizontal da busca: foto à esquerda e o essencial para escolher. */
export function PlaceCompactCard({ place, selected = false }: PlaceCompactCardProps) {
  const openStatus = getPlaceOpenStatus(place)

  return (
    <Link
      to={`/local/${place.id}`}
      aria-label={place.nome}
      aria-current={selected ? 'true' : undefined}
      className={`group relative flex h-full animate-fade-up gap-3 p-2.5 transition-shadow hover:shadow-md ${cardClassName} ${selected ? 'ring-2 ring-brand' : ''}`}
    >
      <div className="size-26 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:size-28">
        <FadeInImage
          src={place.imagens.principal}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover group-hover:scale-105"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 text-xs text-gray-500 sm:text-sm">
        {/* O espaço à direita é do coração. */}
        <h2 className="line-clamp-2 pr-9 text-sm font-bold text-gray-900 transition-colors group-hover:text-brand sm:text-base">
          {place.nome}
        </h2>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-bold ${
              openStatus.isOpen
                ? 'bg-emerald-50 text-emerald-700'
                : openStatus.isUnknown
                  ? 'bg-gray-100 text-gray-600'
                  : 'bg-rose-50 text-rose-700'
            }`}
          >
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {openStatus.statusLabel}
          </span>
          <span className="font-bold text-brand">{findCategory(place.categoriaId)?.nome}</span>
        </p>

        <p className="flex min-w-0 items-center gap-1">
          <MapPin className="size-3.5 shrink-0 text-gray-400" aria-hidden="true" />
          <span className="truncate">{place.endereco.bairro ?? 'Bairro não informado'}</span>
        </p>
        <p className="flex min-w-0 items-center gap-1">
          <Clock className="size-3.5 shrink-0 text-gray-400" aria-hidden="true" />
          <span className="truncate">{openStatus.hoursText}</span>
        </p>
      </div>

      <FavoriteCardButton tipo="local" id={place.id} />
    </Link>
  )
}
