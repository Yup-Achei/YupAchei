import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { copyText } from '@/lib/copyText'

/** Retorno do compartilhar quando não há folha do sistema: link copiado ou link para copiar à mão. */
export type ShareStatus = { kind: 'idle' } | { kind: 'copied' } | { kind: 'manual'; url: string }

interface DetailActions {
  /** Volta para a tela anterior do app; aberto direto pela URL, vai para `fallback`. */
  goBack: () => void
  /** Folha de compartilhamento do sistema; sem ela (ou se falhar), copia o link. */
  share: () => void
  shareStatus: ShareStatus
}

function isUserCancel(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

/** Ações comuns às telas de detalhe (local, evento): voltar e compartilhar. */
export function useDetailActions(title: string, fallback = '/'): DetailActions {
  const location = useLocation()
  const navigate = useNavigate()
  const [shareStatus, setShareStatus] = useState<ShareStatus>({ kind: 'idle' })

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

    // Só existe em página segura (https ou localhost); no celular pelo IP da máquina, não.
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        // Fechar a folha não é erro; qualquer outra falha cai para copiar o link.
        if (isUserCancel(error)) {
          return
        }
      }
    }

    const copied = await copyText(url)
    setShareStatus(copied ? { kind: 'copied' } : { kind: 'manual', url })
  }

  return { goBack, share: () => void shareLink(), shareStatus }
}
