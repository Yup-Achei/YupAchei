import { MapPinOff } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { NotFoundState } from '@/components/NotFoundState'

import { listCategories } from '@/features/categories/categories'
import { PhotoViewer } from '@/features/places/components/PhotoViewer'
import { PlaceDetailDesktop } from '@/features/places/components/PlaceDetailDesktop'
import { PlaceDetailMobile } from '@/features/places/components/PlaceDetailMobile'
import type { PlaceDetailViewProps } from '@/features/places/components/placeDetailView'
import { findTag, type Tag } from '@/features/tags/tags'
import { useFavorites } from '@/features/favorites/useFavorites'
import { usePlace } from '@/hooks/useCatalog'
import { useDetailActions } from '@/hooks/useDetailActions'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { buildMapUrl } from '@/lib/mapUrl'

/** Mesmo ponto do `lg` do Tailwind. */
const DESKTOP_QUERY = '(min-width: 1024px)'

export function PlaceDetailPage() {
  const { id = '' } = useParams()
  const { place, loading } = usePlace(id)
  const favorites = useFavorites()
  const { goBack, share, shareStatus } = useDetailActions(place?.nome ?? '')
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)

  useDocumentTitle(place?.nome ?? 'Local não encontrado')

  if (loading) {
    return (
      <div className="py-16 text-center text-sm font-semibold text-gray-500">
        Carregando local...
      </div>
    )
  }

  if (!place) {
    return (
      <NotFoundState
        icon={MapPinOff}
        title="Local não encontrado"
        message="Esse local não existe ou ainda não foi publicado."
        actionLabel="Voltar para o início"
        actionTo="/"
      />
    )
  }

  const category = listCategories('local').find(
    (item) => item.id === place.categoriaId,
  )
  const tags = place.tags
    .map((tagId) => findTag(tagId))
    .filter((tag): tag is Tag => tag !== null)
  const mapUrl = buildMapUrl(place.coordenadas)
  const view: PlaceDetailViewProps = {
    place,
    categoryName: category?.nome ?? 'Local',
    tags,
    mapUrl,
    isFavorite: favorites.isFavorite('local', place.id),
    shareStatus,
    onToggleFavorite: () => favorites.toggleFavorite('local', place.id),
    onShare: share,
    onBack: goBack,
    onOpenPhoto: setPhotoIndex,
  }

  // Um layout de cada vez: o HTML não fica duplicado (nem o mapa carregado duas vezes).
  return (
    <>
      {isDesktop ? (
        <PlaceDetailDesktop {...view} />
      ) : (
        <PlaceDetailMobile {...view} />
      )}

      {photoIndex !== null && (
        <PhotoViewer
          photos={[place.imagens.principal, ...place.imagens.galeria]}
          placeName={place.nome}
          initialIndex={photoIndex}
          onClose={() => setPhotoIndex(null)}
        />
      )}
    </>
  )
}
