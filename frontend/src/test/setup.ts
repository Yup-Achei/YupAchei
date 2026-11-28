// Roda antes de cada arquivo de teste (vitest.config.ts -> setupFiles).
// Registra matchers como toBeInTheDocument no expect do Vitest.
import '@testing-library/jest-dom/vitest'

import { afterEach } from 'vitest'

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

// O jsdom não implementa scrollTo; o roteador o chama a cada troca de tela.
window.scrollTo = () => {}

// Favoritos ficam no localStorage (KAN-63): cada teste começa sem nenhum salvo.
afterEach(() => {
  window.localStorage.clear()
  resetFavoritesStore()
})
