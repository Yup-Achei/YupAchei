import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

interface DetailActions {
  /** Volta para a tela anterior do app; aberto direto pela URL, vai para `fallback`. */
  goBack: () => void
  /** Folha de compartilhamento do sistema ou, sem ela, copia o link. */
  share: () => void
  /** Verdadeiro depois que o link foi copiado (sem folha de compartilhamento). */
  linkCopied: boolean
}

/** Ações comuns às telas de detalhe (local, evento): voltar e compartilhar. */
export function useDetailActions(title: string, fallback = '/'): DetailActions {
  const location = useLocation()
  const navigate = useNavigate()
  const [linkCopied, setLinkCopied] = useState(false)

  function goBack() {
    // Acesso direto pela URL não tem página anterior dentro do app.
    if (location.key === 'default') {
      void navigate(fallback)
    } else {
      void navigate(-1)
    }
  }

  async function shareLink() {
    const url = window.location.href

    if (typeof navigator.share === 'function') {
      // O usuário pode fechar a folha de compartilhamento; isso não é erro.
      await navigator.share({ title, url }).catch(() => undefined)
      return
    }

    await navigator.clipboard.writeText(url)
    setLinkCopied(true)
  }

  return { goBack, share: () => void shareLink(), linkCopied }
}
