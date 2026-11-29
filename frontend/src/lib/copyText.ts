/**
 * Copia um texto para a área de transferência. Tenta a API moderna e, quando ela não existe
 * (página http fora do localhost, como o celular abrindo o servidor de desenvolvimento pelo IP)
 * ou falha, o `execCommand('copy')` antigo. Devolve se conseguiu copiar.
 */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Permissão negada ou contexto inseguro: tenta o caminho antigo.
    }
  }

  return copyWithTextarea(text)
}

function copyWithTextarea(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.readOnly = true
  textarea.setAttribute('aria-hidden', 'true')
  textarea.style.position = 'fixed'
  textarea.style.top = '-1000px'
  textarea.style.opacity = '0'
  document.body.append(textarea)
  textarea.select()
  textarea.setSelectionRange(0, text.length)

  try {
    // Obsoleto, mas é o único que copia em página não segura (iOS e Android).
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    textarea.remove()
  }
}
