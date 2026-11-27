import { ChevronLeft, Heart, MapPin, Share2 } from 'lucide-react'

import { LazyPlaceMap } from '@/features/places/components/LazyPlaceMap'
import { OpeningHoursSection } from '@/features/places/components/OpeningHoursSection'
import { PlaceAddress } from '@/features/places/components/PlaceAddress'
import { PlaceContacts } from '@/features/places/components/PlaceContacts'
import type { PlaceDetailViewProps } from '@/features/places/components/placeDetailView'
import { PlaceMeta } from '@/features/places/components/PlaceMeta'
import { PlaceTagList } from '@/features/places/components/PlaceTagList'

const heroButton =
  'flex size-11 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-brand'

export function PlaceDetailMobile({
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
    <article className="flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gray-100 shadow-lg sm:aspect-[16/7]">
        <img
          src={place.imagens.principal}
          alt=""
          fetchPriority="high"
          className="size-full object-cover"
        />
        <button
          type="button"
          aria-label="Ampliar a foto principal"
          onClick={() => onOpenPhoto(0)}
          className="absolute inset-0 cursor-zoom-in bg-linear-to-t from-slate-950/40 via-transparent to-slate-950/30 focus-visible:ring-4 focus-visible:ring-brand focus-visible:outline-none focus-visible:ring-inset"
        />

        <button
          type="button"
          aria-label="Voltar"
          onClick={onBack}
          className={`absolute top-3 left-3 ${heroButton}`}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>

        <div className="absolute top-3 right-3 flex gap-2">
          <button
            type="button"
            aria-label="Favoritar"
            aria-pressed={isFavorite}
            onClick={onToggleFavorite}
            className={heroButton}
          >
            <Heart
              className={`size-4 ${isFavorite ? 'fill-brand text-brand' : ''}`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            aria-label="Compartilhar"
            onClick={onShare}
            className={heroButton}
          >
            <Share2 className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* 16px de folga acima do cartão (que sobe -mt-10) e alinhado ao texto dele (padding + 1px da borda). */}
        <span className="absolute bottom-14 left-4.25 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-brand shadow-xs backdrop-blur-xs sm:left-6.25">
          {categoryName}
        </span>
      </div>

      <div className="relative z-10 -mt-10 flex flex-col gap-6 rounded-3xl border border-gray-100 bg-white px-4 py-5 shadow-sm sm:px-6 sm:py-6">
        {linkCopied && (
          <p
            role="status"
            className="rounded-xl bg-brand-light px-3 py-2 text-center text-xs font-semibold text-brand"
          >
            Link copiado para a área de transferência.
          </p>
        )}

        <section className="flex flex-col gap-3">
          <h1 className="text-xl leading-tight font-extrabold text-gray-900 sm:text-2xl">
            {place.nome}
          </h1>
          <PlaceMeta place={place} />
          <PlaceAddress endereco={place.endereco} />
          <p className="text-sm leading-relaxed text-gray-600">
            {place.descricao}
          </p>
          <PlaceTagList tags={tags} />
        </section>

        <section aria-label="Localização" className="flex flex-col gap-3">
          <LazyPlaceMap
            coordenadas={place.coordenadas}
            label={`Mapa de ${place.nome}`}
            className="h-44 sm:h-56"
          />
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand text-sm font-bold text-white shadow-md transition-colors hover:bg-brand-hover"
          >
            <MapPin className="size-4" aria-hidden="true" />
            Ver no mapa
          </a>
        </section>

        {place.imagens.galeria.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-bold text-gray-900 sm:text-lg">
              Fotos
            </h2>
            <ul className="scroll-brand flex gap-3 overflow-x-auto pb-4">
              {place.imagens.galeria.map((src, index) => (
                <li
                  key={src}
                  className="aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-2xl bg-gray-100 sm:w-48"
                >
                  <button
                    type="button"
                    aria-label={`Ampliar foto ${index + 1} da galeria`}
                    onClick={() => onOpenPhoto(index + 1)}
                    className="size-full cursor-zoom-in focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none focus-visible:ring-inset"
                  >
                    <img
                      src={src}
                      alt={`Foto ${index + 1} de ${place.nome}`}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <OpeningHoursSection place={place} collapsible />

        <PlaceContacts contact={place.contato} />

        <p className="text-xs text-gray-500">
          Indicado por{' '}
          <strong className="text-gray-700">{place.indicadoPor}</strong>
        </p>

        <button
          type="button"
          onClick={onToggleFavorite}
          className={`flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-bold shadow-md transition-colors ${
            isFavorite
              ? 'border border-brand bg-white text-brand hover:bg-brand-light'
              : 'bg-brand text-white hover:bg-brand-hover'
          }`}
        >
          <Heart
            className={`size-4 ${isFavorite ? 'fill-brand' : ''}`}
            aria-hidden="true"
          />
          {isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        </button>
      </div>
    </article>
  )
}
