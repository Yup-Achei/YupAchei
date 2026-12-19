// Roda antes de cada arquivo de teste (vitest.config.ts -> setupFiles).
// Registra matchers como toBeInTheDocument no expect do Vitest.
import '@testing-library/jest-dom/vitest'

import { afterEach, beforeAll, beforeEach, vi } from 'vitest'

import { resetFavoritesStore } from '@/features/favorites/favoritesStore'

// O jsdom não implementa showModal/close do <dialog>; o navegador real implementa.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}

// O jsdom não tem AnimationEvent; precisa existir ANTES de importar react-dom / @testing-library/react,
// senão o React escuta só "webkitAnimationEnd" e o onAnimationEnd (KAN-65) nunca dispara nos testes.
if (typeof window.AnimationEvent === 'undefined') {
  class AnimationEventPolyfill extends Event {
    readonly animationName: string
    readonly elapsedTime: number
    readonly pseudoElement: string

    constructor(type: string, init: AnimationEventInit = {}) {
      super(type, init)
      this.animationName = init.animationName ?? ''
      this.elapsedTime = init.elapsedTime ?? 0
      this.pseudoElement = init.pseudoElement ?? ''
    }
  }
  window.AnimationEvent = AnimationEventPolyfill as typeof AnimationEvent
}

// O jsdom não implementa scrollTo; o roteador o chama a cada troca de tela.
window.scrollTo = () => {}

// Rotas lazy (React Router) e mapas (React.lazy) podem passar de 1 s sob carga paralela no Vitest.
// Import dinâmico após o polyfill de AnimationEvent garante que react-dom enxergue AnimationEvent.
beforeAll(async () => {
  const { configure } = await import('@testing-library/react')
  configure({ asyncUtilTimeout: 3000 })
})

// Evita conexões HTTP reais contra localhost:5244 durante a suíte de testes unitários;
// testes de serviço que validam a API substituem `fetch` explicitamente com `vi.stubGlobal`.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
  )
})

// Favoritos ficam no localStorage (KAN-63): cada teste começa sem nenhum salvo.
afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  resetFavoritesStore()
})
