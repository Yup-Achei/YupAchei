import { useState, type ImgHTMLAttributes } from 'react'

type FadeInImageProps = ImgHTMLAttributes<HTMLImageElement>

/**
 * Imagem que surge aos poucos quando termina de carregar (KAN-65). O espaço vem do
 * contêiner (aspect-ratio ou absolute), então não há salto de layout. Em erro também
 * aparece, para o fundo do contêiner não ficar escondido atrás de uma imagem invisível.
 */
export function FadeInImage({ className = '', onLoad, onError, ...props }: FadeInImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <img
      {...props}
      // Imagem já em cache pode terminar antes do onLoad ser ligado.
      ref={(node) => {
        if (node?.complete && node.naturalWidth > 0) {
          setLoaded(true)
        }
      }}
      onLoad={(loadEvent) => {
        setLoaded(true)
        onLoad?.(loadEvent)
      }}
      onError={(errorEvent) => {
        setLoaded(true)
        onError?.(errorEvent)
      }}
      data-loaded={loaded}
      className={`transition-[opacity,transform] duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  )
}
