import {
  DetailBackButton,
  DetailDesktopHeader,
  detailCard,
  LinkCopiedNotice,
} from '@/components/detail/DetailParts'
import { sectionTitleClassName } from '@/components/ui/styles'
import { LazyPlaceMap } from '@/features/places/components/LazyPlaceMap'
import { OpeningHoursSection } from '@/features/places/components/OpeningHoursSection'
import { PlaceAddress } from '@/features/places/components/PlaceAddress'
import { PlaceContacts } from '@/features/places/components/PlaceContacts'
import type { PlaceDetailViewProps } from '@/features/places/components/placeDetailView'
import { PlaceMeta } from '@/features/places/components/PlaceMeta'
import { PlacePhotoMosaic } from '@/features/places/components/PlacePhotoMosaic'
import { PlaceTagList } from '@/features/places/components/PlaceTagList'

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
      <DetailBackButton onBack={onBack} />

      <DetailDesktopHeader
        categoryName={categoryName}
        title={place.nome}
        meta={<PlaceMeta place={place} />}
        mapUrl={mapUrl}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onShare={onShare}
      />

      <LinkCopiedNotice show={linkCopied} />

      <PlacePhotoMosaic place={place} onOpenPhoto={onOpenPhoto} />

      <div className="grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
        <div className="flex flex-col gap-6">
          <PlaceAddress endereco={place.endereco} />
          <p className="max-w-prose text-base leading-relaxed text-gray-600">
            {place.descricao}
          </p>
          <PlaceTagList tags={tags} />

          <section className="flex flex-col gap-3">
            <h2 className={sectionTitleClassName}>Como chegar</h2>
            <LazyPlaceMap
              coordenadas={place.coordenadas}
              label={`Mapa de ${place.nome}`}
              className="h-80"
            />
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <div className={detailCard}>
            <OpeningHoursSection place={place} />
          </div>
          <div className={`${detailCard} flex flex-col gap-3`}>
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
