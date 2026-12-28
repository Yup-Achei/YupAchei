import type { ReactNode } from 'react'

import { FadeInImage } from '@/components/ui/FadeInImage'

interface PageHeroProps {
  title: string
  subtitle: string
  /** Foto de fundo (decorativa). Sem ela, fica só o fundo de cor. */
  image?: string
  /** Versões da foto por largura; o navegador escolhe conforme a tela. */
  imageSrcSet?: string
  /** `neutral` escurece em cinza; `brand` em roxo (Home, Busca e Eventos). */
  tone?: 'neutral' | 'brand'
  /** `lg` é o mais alto (Home e Busca); `md` o das demais telas. */
  size?: 'md' | 'lg'
  /** Conteúdo abaixo do subtítulo, como o campo de busca. */
  children?: ReactNode
}

const toneClassName = {
  neutral: {
    background: 'bg-slate-900',
    overlay: 'from-slate-950/90 via-slate-950/45 to-slate-950/5',
  },
  brand: {
    background: 'bg-linear-to-r from-[#1e1b4b] via-[#4c1d95] to-brand',
    overlay: 'from-slate-950/90 via-[#1e1b4b]/55 to-[#4c1d95]/20',
  },
} as const

const sizeClassName = {
  md: 'min-h-[180px] pt-16 sm:min-h-[220px] md:min-h-[260px] lg:min-h-[300px]',
  lg: 'min-h-[200px] pt-20 sm:min-h-[240px] md:min-h-[300px] md:pt-24 lg:min-h-[360px] lg:pt-28',
} as const

/** Banner do topo das telas de lista: imagem, degradê para legibilidade, título e subtítulo. */
export function PageHero({
  title,
  subtitle,
  image,
  imageSrcSet,
  tone = 'neutral',
  size = 'md',
  children,
}: PageHeroProps) {
  const colors = toneClassName[tone]

  return (
    <section
      className={`relative flex flex-col justify-end overflow-hidden rounded-3xl px-4 pb-4 text-white shadow-lg sm:px-6 sm:pb-6 md:px-8 lg:px-10 lg:pb-8 ${colors.background} ${sizeClassName[size]}`}
    >
      {image && (
        <FadeInImage
          srcSet={imageSrcSet}
          sizes={imageSrcSet ? '100vw' : undefined}
          src={image}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <div aria-hidden="true" className={`absolute inset-0 bg-linear-to-t ${colors.overlay}`} />

      <div className="relative z-10 flex flex-col">
        <h1 className="text-xl leading-tight font-extrabold text-white sm:text-2xl md:text-3xl lg:text-4xl">
          {title}
        </h1>
        <p className="mt-1 text-sm leading-snug text-white/90 sm:text-base md:text-lg lg:mt-2">
          {subtitle}
        </p>
        {children}
      </div>
    </section>
  )
}
