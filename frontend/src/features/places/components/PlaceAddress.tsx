import { MapPin } from 'lucide-react'

import { formatAddress } from '@/features/places/formatAddress'
import type { Address } from '@/features/places/places'

export function PlaceAddress({ endereco }: { endereco: Address }) {
  return (
    <p className="flex items-start gap-1.5 text-sm text-gray-600">
      <MapPin
        className="mt-0.5 size-4 shrink-0 text-gray-400"
        aria-hidden="true"
      />
      <span>{formatAddress(endereco)}</span>
    </p>
  )
}
