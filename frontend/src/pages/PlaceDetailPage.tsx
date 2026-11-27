import { MapPinOff } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'

import { listCategories } from '@/features/categories/categories'
import { PhotoViewer } from '@/features/places/components/PhotoViewer'
import { PlaceDetailDesktop } from '@/features/places/components/PlaceDetailDesktop'
import { PlaceDetailMobile } from '@/features/places/components/PlaceDetailMobile'
import type { PlaceDetailViewProps } from '@/features/places/components/placeDetailView'
import { findPlace } from '@/features/places/places'
import { findTag, type Tag } from '@/features/tags/tags'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/** Mesmo ponto do `lg` do Tailwind. */
const DESKTOP_QUERY = '(min-width: 1024px)'

export function PlaceDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const place = findPlace(id)
  const [isFavorite, setIsFavorite] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)

  useDocumentTitle(place?.nome ?? 'Local não encontrado')

  if (!place) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-3xl border border-gray-100 bg-white px-6 py-12 text-center shadow-xs">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
          <MapPinOff className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-lg font-extrabold text-gray-900">
          Local não encontrado
        </h1>
        <p className="max-w-xs text-sm text-gray-500">
          Esse local não existe ou ainda não foi publicado.
        </p>
        <Link
          to="/"
          className="mt-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
        >
          Voltar para o início
        </Link>
      </section>
    )
  }

  const category = listCategories('local').find(
    (item) => item.id === place.categoriaId,
  )
  const tags = place.tags
    .map((tagId) => findTag(tagId))
    .filter((tag): tag is Tag => tag !== null)
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${place.coordenadas.lat},${place.coordenadas.lng}`
  const placeName = place.nome

  function goBack() {
    // Acesso direto pela URL não tem página anterior dentro do app.
    if (location.key === 'default') {
      void navigate('/')
    } else {
      void navigate(-1)
    }
  }

  async function share() {
    const url = window.location.href

    if (typeof navigator.share === 'function') {
      // O usuário pode fechar a folha de compartilhamento; isso não é erro.
      await navigator.share({ title: placeName, url }).catch(() => undefined)
      return
    }

    await navigator.clipboard.writeText(url)
    setLinkCopied(true)
  }

  const view: PlaceDetailViewProps = {
    place,
    categoryName: category?.nome ?? 'Local',
    tags,
    mapUrl,
    isFavorite,
    linkCopied,
    onToggleFavorite: () => setIsFavorite((value) => !value),
    onShare: () => void share(),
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
