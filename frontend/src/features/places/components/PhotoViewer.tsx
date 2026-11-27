import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/** Distância mínima, em px, para o deslize trocar de foto. */
const SWIPE_DISTANCE = 50

const controlButton =
  'flex size-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none'

interface PhotoViewerProps {
  photos: readonly string[]
  placeName: string
  initialIndex: number
  onClose: () => void
}

/** Visualizador em tela cheia. O <dialog> modal já prende o foco e fecha com Esc. */
export function PhotoViewer({
  photos,
  placeName,
  initialIndex,
  onClose,
}: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const touchStart = useRef<number | null>(null)
  const [index, setIndex] = useState(initialIndex)
  const total = photos.length

  useEffect(() => {
    const dialog = dialogRef.current

    if (dialog && !dialog.open) {
      dialog.showModal()
    }

    // O modal não trava a rolagem da página por conta própria.
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  function move(step: number) {
    setIndex((current) => (current + step + total) % total)
  }

  // Fechar pelo próprio dialog devolve o foco para a foto que o abriu.
  function close() {
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Fotos de ${placeName}`}
      onClose={onClose}
      // Clique em qualquer área vazia (fora da foto, do contador e dos botões) fecha.
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest('img, button, p')) {
          close()
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          move(-1)
        }
        if (event.key === 'ArrowRight') {
          move(1)
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-slate-950/95 p-0 text-white backdrop:bg-slate-950/95"
    >
      <div className="flex h-full flex-col gap-3 p-3 sm:p-5">
        <div className="flex items-center justify-between">
          <p aria-live="polite" className="text-sm font-bold">
            {index + 1} de {total}
          </p>
          <button
            type="button"
            aria-label="Fechar"
            onClick={close}
            className={controlButton}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Deslizar o dedo troca de foto. */}
        <div
          className="flex min-h-0 flex-1 items-center justify-center"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null || total < 2) {
              return
            }

            const distance =
              event.changedTouches[0].clientX - touchStart.current
            touchStart.current = null

            if (Math.abs(distance) >= SWIPE_DISTANCE) {
              move(distance > 0 ? -1 : 1)
            }
          }}
        >
          <img
            src={photos[index]}
            alt={`Foto ${index + 1} de ${total}: ${placeName}`}
            className="max-h-full max-w-full rounded-xl object-contain"
          />
        </div>

        {total > 1 && (
          <div className="flex justify-center gap-4">
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={() => move(-1)}
              className={controlButton}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Próxima foto"
              onClick={() => move(1)}
              className={controlButton}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
