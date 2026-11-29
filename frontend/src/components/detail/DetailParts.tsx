import { ChevronLeft, Heart, MapPin, Share2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { buttonClassName, panelClassName } from '@/components/ui/styles'
import type { ShareStatus } from '@/hooks/useDetailActions'
import { usePopAnimation } from '@/hooks/usePopAnimation'

/** Peças comuns às telas de detalhe (local e evento), no celular e no desktop. */

const secondaryButton = buttonClassName({ variant: 'outline', size: 'lg' })

const heroButton =
  'flex size-11 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-brand'

export const detailCard = `${panelClassName} p-6`

interface FavoriteProps {
  isFavorite: boolean
  onToggleFavorite: () => void
}

function HeartIcon({ isFavorite, className = '' }: { isFavorite: boolean; className?: string }) {
  return (
    <Heart
      className={`size-4 ${isFavorite ? 'fill-brand text-brand' : ''} ${className}`}
      aria-hidden="true"
    />
  )
}

/** Favoritar com o "pulo" do coração só ao salvar (KAN-65). */
function useFavoriteToggle({ isFavorite, onToggleFavorite }: FavoriteProps) {
  const { popClassName, pop, onAnimationEnd } = usePopAnimation()

  return {
    popClassName,
    onAnimationEnd,
    toggle: () => {
      if (!isFavorite) {
        pop()
      }
      onToggleFavorite()
    },
  }
}

export function DetailBackButton({ onBack }: { onBack: () => void }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="flex w-fit items-center gap-1 text-sm font-semibold text-gray-600 transition-colors hover:text-brand"
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      Voltar
    </button>
  )
}

interface DetailDesktopHeaderProps extends FavoriteProps {
  categoryName: string
  title: string
  meta: ReactNode
  /** Sem coordenadas não há "Ver no mapa". */
  mapUrl: string | null
  onShare: () => void
}

/** Topo do desktop: categoria, título, resumo e as ações (mapa, favoritar, compartilhar). */
export function DetailDesktopHeader({
  categoryName,
  title,
  meta,
  mapUrl,
  isFavorite,
  onToggleFavorite,
  onShare,
}: DetailDesktopHeaderProps) {
  const favorite = useFavoriteToggle({ isFavorite, onToggleFavorite })

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-3">
        <span className="w-fit rounded-lg bg-brand-light px-2.5 py-1 text-xs font-bold text-brand">
          {categoryName}
        </span>
        <h1 className="text-4xl font-extrabold text-gray-900">{title}</h1>
        {meta}
      </div>

      <div className="flex shrink-0 gap-3">
        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName({ size: 'lg' })}
          >
            <MapPin className="size-4" aria-hidden="true" />
            Ver no mapa
          </a>
        )}
        <button
          type="button"
          aria-pressed={isFavorite}
          onClick={favorite.toggle}
          onAnimationEnd={favorite.onAnimationEnd}
          className={secondaryButton}
        >
          <HeartIcon isFavorite={isFavorite} className={favorite.popClassName} />
          Favoritar
        </button>
        <button type="button" onClick={onShare} className={secondaryButton}>
          <Share2 className="size-4" aria-hidden="true" />
          Compartilhar
        </button>
      </div>
    </header>
  )
}

/** Aviso do compartilhar: link copiado ou, sem como copiar, o link para copiar à mão. */
export function ShareNotice({ status }: { status: ShareStatus }) {
  if (status.kind === 'idle') {
    return null
  }

  return (
    <p
      role="status"
      className="rounded-xl bg-brand-light px-3 py-2 text-center text-xs font-semibold text-brand"
    >
      {status.kind === 'copied' ? (
        'Link copiado para a área de transferência.'
      ) : (
        <>
          Copie o link: <span className="break-all select-all">{status.url}</span>
        </>
      )}
    </p>
  )
}

interface DetailMobileHeroProps extends FavoriteProps {
  image: string
  categoryName: string
  onShare: () => void
  onBack: () => void
  onOpenPhoto: (index: number) => void
}

/** Topo do celular: foto principal (abre ampliada), voltar, favoritar, compartilhar e categoria. */
export function DetailMobileHero({
  image,
  categoryName,
  isFavorite,
  onToggleFavorite,
  onShare,
  onBack,
  onOpenPhoto,
}: DetailMobileHeroProps) {
  const favorite = useFavoriteToggle({ isFavorite, onToggleFavorite })

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gray-100 shadow-lg sm:aspect-[16/7]">
      <img src={image} alt="" fetchPriority="high" className="size-full object-cover" />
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
          onClick={favorite.toggle}
          onAnimationEnd={favorite.onAnimationEnd}
          className={heroButton}
        >
          <HeartIcon isFavorite={isFavorite} className={favorite.popClassName} />
        </button>
        <button type="button" aria-label="Compartilhar" onClick={onShare} className={heroButton}>
          <Share2 className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* 16px de folga acima do cartão (que sobe -mt-10) e alinhado ao texto dele (padding + 1px da borda). */}
      <span className="absolute bottom-14 left-4.25 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-brand shadow-xs backdrop-blur-xs sm:left-6.25">
        {categoryName}
      </span>
    </div>
  )
}

/** Cartão branco que sobe sobre o hero no celular. */
export function DetailMobileCard({ children }: { children: ReactNode }) {
  return (
    <div className={`relative z-10 -mt-10 flex flex-col gap-6 ${panelClassName} px-4 py-5 sm:px-6 sm:py-6`}>
      {children}
    </div>
  )
}

/** "Ver no mapa" em largura total, abaixo do mapa no celular. */
export function DetailMapLink({ mapUrl }: { mapUrl: string }) {
  return (
    <a
      href={mapUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${buttonClassName({ size: 'lg' })} w-full`}
    >
      <MapPin className="size-4" aria-hidden="true" />
      Ver no mapa
    </a>
  )
}

/** Botão grande do fim da tela no celular. */
export function DetailFavoriteButton({ isFavorite, onToggleFavorite }: FavoriteProps) {
  const favorite = useFavoriteToggle({ isFavorite, onToggleFavorite })

  return (
    <button
      type="button"
      onClick={favorite.toggle}
      onAnimationEnd={favorite.onAnimationEnd}
      className={`${buttonClassName({ variant: isFavorite ? 'soft' : 'primary', size: 'lg' })} w-full`}
    >
      <Heart
        className={`size-4 ${isFavorite ? 'fill-current' : ''} ${favorite.popClassName}`}
        aria-hidden="true"
      />
      {isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
    </button>
  )
}
