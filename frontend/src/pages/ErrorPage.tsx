import { TriangleAlert } from 'lucide-react'

import { EmptyState } from '@/components/ui/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/** Substitui a tela técnica do React Router quando uma tela falha ao ser montada. */
export function ErrorPage() {
  useDocumentTitle('Algo deu errado')

  return (
    <EmptyState
      icon={TriangleAlert}
      title="Algo deu errado"
      message="Não conseguimos mostrar esta tela. Tente de novo em instantes."
      actions={[
        // Recarregar também baixa de novo um trecho do app que não chegou (rede ou versão nova).
        { label: 'Tentar de novo', onClick: () => window.location.reload() },
        { label: 'Voltar ao início', to: '/', variant: 'outline' },
      ]}
      tone="solid"
      headingLevel="h1"
    />
  )
}
