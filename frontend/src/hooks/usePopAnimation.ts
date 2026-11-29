import { useState } from 'react'

/**
 * "Pulo" curto de confirmação (KAN-65), como o coração ao favoritar.
 * Chame `pop()` no clique e passe `onAnimationEnd` ao elemento animado (ou a um ancestral,
 * já que o evento sobe), para a classe sair e o próximo clique animar de novo.
 */
export function usePopAnimation() {
  const [active, setActive] = useState(false)

  return {
    popClassName: active ? 'animate-pop' : '',
    pop: () => setActive(true),
    onAnimationEnd: () => setActive(false),
  }
}
