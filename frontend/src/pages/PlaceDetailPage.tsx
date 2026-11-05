import { useParams } from 'react-router'

import { findPlace } from '@/features/places/places'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function PlaceDetailPage() {
  const { id } = useParams()

  useDocumentTitle(findPlace(id ?? '')?.nome ?? 'Local')

  return <h1>Lugar { id }</h1>
}
