import { MapPinOff } from 'lucide-react'

import { EmptyState } from '@/components/ui/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/** Endereço que não corresponde a nenhuma rota. */
export function NotFoundPage() {
  useDocumentTitle('Página não encontrada')

  return (
    <EmptyState
      icon={MapPinOff}
      title="Página não encontrada"
      message="O endereço que você abriu não existe ou mudou de lugar."
      actions={[
        { label: 'Voltar ao início', to: '/' },
        { label: 'Buscar locais', to: '/busca', variant: 'outline' },
      ]}
      tone="solid"
      headingLevel="h1"
    />
  )
}
