import {
  DetailFavoriteButton,
  DetailMapLink,
  DetailMobileCard,
  DetailMobileHero,
  ShareNotice,
} from '@/components/detail/DetailParts'
import { sectionTitleClassName } from '@/components/ui/styles'
import { LazyPlaceMap } from '@/features/places/components/LazyPlaceMap'
import { OpeningHoursSection } from '@/features/places/components/OpeningHoursSection'
import { PlaceAddress } from '@/features/places/components/PlaceAddress'
import { PlaceContacts } from '@/features/places/components/PlaceContacts'
import type { PlaceDetailViewProps } from '@/features/places/components/placeDetailView'
import { PlaceMeta } from '@/features/places/components/PlaceMeta'
import { PlaceTagList } from '@/features/places/components/PlaceTagList'

export function PlaceDetailMobile({
  place,
  categoryName,
  tags,
  mapUrl,
  isFavorite,
  shareStatus,
  onToggleFavorite,
  onShare,
  onBack,
  onOpenPhoto,
}: PlaceDetailViewProps) {
  return (
    <article className="flex flex-col">
      <DetailMobileHero
        image={place.imagens.principal}
        categoryName={categoryName}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onShare={onShare}
        onBack={onBack}
        onOpenPhoto={onOpenPhoto}
      />

      <DetailMobileCard>
        <ShareNotice status={shareStatus} />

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
          {mapUrl && <DetailMapLink mapUrl={mapUrl} />}
        </section>

        {place.imagens.galeria.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className={sectionTitleClassName}>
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
                      decoding="async"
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

        <DetailFavoriteButton isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
      </DetailMobileCard>
    </article>
  )
}
