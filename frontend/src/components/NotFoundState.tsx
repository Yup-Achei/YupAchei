import type { LucideIcon } from 'lucide-react'

import { EmptyState } from '@/components/ui/EmptyState'

interface NotFoundStateProps {
  icon: LucideIcon
  title: string
  message: string
  actionLabel: string
  actionTo: string
}

/** Aviso de conteúdo inexistente (local, evento, categoria), com um caminho de volta. */
export function NotFoundState({ icon, title, message, actionLabel, actionTo }: NotFoundStateProps) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      message={message}
      actions={[{ label: actionLabel, to: actionTo }]}
      tone="solid"
      headingLevel="h1"
    />
  )
}
