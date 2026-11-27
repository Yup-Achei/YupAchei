import { ChevronLeft, Heart, MapPin, Share2 } from 'lucide-react'

import { LazyPlaceMap } from '@/features/places/components/LazyPlaceMap'
import { OpeningHoursSection } from '@/features/places/components/OpeningHoursSection'
import { PlaceAddress } from '@/features/places/components/PlaceAddress'
import { PlaceContacts } from '@/features/places/components/PlaceContacts'
import type { PlaceDetailViewProps } from '@/features/places/components/placeDetailView'
import { PlaceMeta } from '@/features/places/components/PlaceMeta'
import { PlacePhotoMosaic } from '@/features/places/components/PlacePhotoMosaic'
import { PlaceTagList } from '@/features/places/components/PlaceTagList'

const secondaryButton =
  'flex h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-brand-light hover:text-brand'

const card = 'rounded-3xl border border-gray-100 bg-white p-6 shadow-xs'

export function PlaceDetailDesktop({
  place,
  categoryName,
  tags,
  mapUrl,
  isFavorite,
  linkCopied,
  onToggleFavorite,
  onShare,
  onBack,
  onOpenPhoto,
}: PlaceDetailViewProps) {
  return (
    <article className="flex flex-col gap-5">
      <button
        type="button"
        onClick={onBack}
        className="flex w-fit items-center gap-1 text-sm font-semibold text-gray-600 transition-colors hover:text-brand"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Voltar
      </button>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-3">
          <span className="w-fit rounded-lg bg-brand-light px-2.5 py-1 text-xs font-bold text-brand">
            {categoryName}
          </span>
          <h1 className="text-4xl font-extrabold text-gray-900">
            {place.nome}
          </h1>
          <PlaceMeta place={place} />
        </div>

        <div className="flex shrink-0 gap-3">
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-brand-hover"
          >
            <MapPin className="size-4" aria-hidden="true" />
            Ver no mapa
          </a>
          <button
            type="button"
            aria-pressed={isFavorite}
            onClick={onToggleFavorite}
            className={secondaryButton}
          >
            <Heart
              className={`size-4 ${isFavorite ? 'fill-brand text-brand' : ''}`}
              aria-hidden="true"
            />
            Favoritar
          </button>
          <button type="button" onClick={onShare} className={secondaryButton}>
            <Share2 className="size-4" aria-hidden="true" />
            Compartilhar
          </button>
        </div>
      </header>

      {linkCopied && (
        <p
          role="status"
          className="rounded-xl bg-brand-light px-3 py-2 text-center text-xs font-semibold text-brand"
        >
          Link copiado para a área de transferência.
        </p>
      )}

      <PlacePhotoMosaic place={place} onOpenPhoto={onOpenPhoto} />

      <div className="grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
        <div className="flex flex-col gap-6">
          <PlaceAddress endereco={place.endereco} />
          <p className="max-w-prose text-base leading-relaxed text-gray-600">
            {place.descricao}
          </p>
          <PlaceTagList tags={tags} />

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-bold text-gray-900">Como chegar</h2>
            <LazyPlaceMap
              coordenadas={place.coordenadas}
              label={`Mapa de ${place.nome}`}
              className="h-80"
            />
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <div className={card}>
            <OpeningHoursSection place={place} />
          </div>
          <div className={`${card} flex flex-col gap-3`}>
            <PlaceContacts contact={place.contato} />
            <p className="text-xs text-gray-500">
              Indicado por{' '}
              <strong className="text-gray-700">{place.indicadoPor}</strong>
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
