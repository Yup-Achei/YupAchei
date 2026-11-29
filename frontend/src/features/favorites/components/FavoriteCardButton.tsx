import { Heart } from 'lucide-react'

import type { FavoriteType } from '@/features/favorites/favoritesStore'
import { useFavorites } from '@/features/favorites/useFavorites'
import { usePopAnimation } from '@/hooks/usePopAnimation'

interface FavoriteCardButtonProps {
  tipo: FavoriteType
  id: string
}

/** Coração no canto da foto dos cards. Fica dentro do link do card, então não deixa o clique navegar. */
export function FavoriteCardButton({ tipo, id }: FavoriteCardButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const saved = isFavorite(tipo, id)
  const { popClassName, pop, onAnimationEnd } = usePopAnimation()

  return (
    <div className="absolute top-2.5 right-2.5">
      <button
        type="button"
        aria-label={saved ? 'Remover dos favoritos' : 'Salvar favorito'}
        aria-pressed={saved}
        onClick={(clickEvent) => {
          clickEvent.preventDefault()
          clickEvent.stopPropagation()
          if (!saved) {
            pop()
          }
          toggleFavorite(tipo, id)
        }}
        onAnimationEnd={onAnimationEnd}
        className="flex size-7 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-brand sm:size-8"
      >
        <Heart
          className={`size-3.5 sm:size-4 ${saved ? 'fill-brand text-brand' : ''} ${popClassName}`}
          aria-hidden="true"
        />
      </button>
    </div>
  )
}
