import type { Place } from '@/features/places/places'

/** Posição de cada foto extra na grade 4x2, conforme quantas existem. */
const extraSpans: Record<number, string[]> = {
  1: ['col-span-2 row-span-2'],
  2: ['col-span-2', 'col-span-2'],
  3: ['col-span-2', '', ''],
}

const photoButton =
  'min-h-0 cursor-zoom-in overflow-hidden bg-gray-100 transition-opacity hover:opacity-90 focus-visible:ring-4 focus-visible:ring-brand focus-visible:outline-none focus-visible:ring-inset'

interface PlacePhotoMosaicProps {
  place: Place
  /** 0 é a foto principal; da 1 em diante, a galeria. */
  onOpenPhoto: (index: number) => void
}

/**
 * Topo do detalhe no desktop. Sem galeria, a foto principal ocupa tudo;
 * com galeria, ela fica com metade e a outra metade recebe até 3 fotos.
 */
export function PlacePhotoMosaic({
  place,
  onOpenPhoto,
}: PlacePhotoMosaicProps) {
  const extras = place.imagens.galeria.slice(0, 3)
  const total = place.imagens.galeria.length + 1

  return (
    <section
      aria-label="Fotos"
      className="relative isolate grid h-96 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl"
    >
      <button
        type="button"
        aria-label="Ampliar a foto principal"
        onClick={() => onOpenPhoto(0)}
        className={`row-span-2 ${photoButton} ${extras.length > 0 ? 'col-span-2' : 'col-span-4'}`}
      >
        <img
          src={place.imagens.principal}
          alt=""
          fetchPriority="high"
          className="size-full object-cover"
        />
      </button>

      {extras.map((src, index) => (
        <button
          key={src}
          type="button"
          aria-label={`Ampliar foto ${index + 1} da galeria`}
          onClick={() => onOpenPhoto(index + 1)}
          className={`${photoButton} ${extraSpans[extras.length][index]}`}
        >
          <img
            src={src}
            alt={`Foto ${index + 1} de ${place.nome}`}
            decoding="async"
            className="size-full object-cover"
          />
        </button>
      ))}

      {/* O mosaico mostra até 3 extras; o restante aparece no visualizador. */}
      {place.imagens.galeria.length > extras.length && (
        <button
          type="button"
          onClick={() => onOpenPhoto(0)}
          className="absolute right-3 bottom-3 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-gray-900 shadow-md hover:text-brand"
        >
          Ver todas as {total} fotos
        </button>
      )}
    </section>
  )
}
