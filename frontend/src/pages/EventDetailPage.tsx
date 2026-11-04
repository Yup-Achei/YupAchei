import { useParams } from 'react-router'

import { findEvent } from '@/features/events/events'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function EventDetailPage() {
  const { id } = useParams()

  useDocumentTitle(findEvent(id ?? '')?.titulo ?? 'Evento')

  return <h1>Evento { id }</h1>
}
