import { Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router'

import { FadeInImage } from '@/components/ui/FadeInImage'
import { listCardClassName } from '@/components/ui/styles'
import { listCategories } from '@/features/categories/categories'
import { FavoriteCardButton } from '@/features/favorites/components/FavoriteCardButton'
import { getPlaceOpenStatus } from '@/features/places/openingStatus'
import type { Place } from '@/features/places/places'

interface PlaceCardProps {
  place: Place
}

export function PlaceCard({ place }: PlaceCardProps) {
  const neighborhood = place.endereco.bairro ?? 'Bairro não informado'
  const category = listCategories('local').find(
    (item) => item.id === place.categoriaId,
  )
  const categoryName = category?.nome ?? 'Local'
  const openStatus = getPlaceOpenStatus(place)

  return (
    <Link
      to={`/local/${place.id}`}
      aria-label={place.nome}
      className={`${listCardClassName} animate-fade-up`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        <FadeInImage
          src={place.imagens.principal}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover group-hover:scale-105"
        />

        {/* Categoria no canto superior esquerdo */}
        <div className="absolute top-2.5 left-2.5">
          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand shadow-xs backdrop-blur-xs sm:text-xs">
            {categoryName}
          </span>
        </div>

        {/* Botão de salvar no canto superior direito */}
        <FavoriteCardButton tipo="local" id={place.id} />

        {/* Status aberto/fechado no canto inferior esquerdo */}
        <div className="absolute bottom-2.5 left-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-gray-800 shadow-xs backdrop-blur-xs sm:text-xs">
            <span
              className={`size-2 rounded-full ${openStatus.isOpen ? 'bg-emerald-500' : openStatus.isUnknown ? 'bg-gray-400' : 'bg-rose-500'}`}
              aria-hidden="true"
            />
            {openStatus.statusLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5 md:p-4">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-brand sm:text-base">
            {place.nome}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500 sm:text-sm">
            {place.descricao}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-xs text-gray-500 sm:text-sm">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin
              className="size-3.5 shrink-0 text-gray-400 sm:size-4"
              aria-hidden="true"
            />
            <span className="truncate">{neighborhood}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Clock
              className="size-3.5 shrink-0 text-gray-400 sm:size-4"
              aria-hidden="true"
            />
            <span className="truncate">{openStatus.hoursText}</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
