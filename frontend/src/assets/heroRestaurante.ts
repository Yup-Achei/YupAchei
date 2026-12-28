import large from './hero-restaurante-1376.webp'
import small from './hero-restaurante-768.webp'

/** Foto do banner em duas larguras: o navegador baixa só a que a tela precisa (KAN-72). */
export const heroRestaurante = {
  src: large,
  srcSet: `${small} 768w, ${large} 1376w`,
}
