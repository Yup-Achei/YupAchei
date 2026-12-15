import { useMemo } from 'react'

import { panelClassName } from '@/components/ui/styles'
import { adminInputClassName } from '@/features/admin/adminStyles'
import { AdminSelect } from '@/features/admin/components/AdminListUi'
import { LazyCoordinatePicker } from '@/features/admin/components/LazyCoordinatePicker'
import { listOfficialNeighborhoods } from '@/features/neighborhoods/neighborhoods'
import type { AddressDto, CoordinatesDto } from '@/types/api'

interface PlaceLocationSectionProps {
  address: AddressDto
  coordinates: CoordinatesDto
  onAddressChange: (next: AddressDto) => void
  onCoordinatesChange: (next: CoordinatesDto) => void
}

export function PlaceLocationSection({
  address,
  coordinates,
  onAddressChange,
  onCoordinatesChange,
}: PlaceLocationSectionProps) {
  const neighborhoods = useMemo(() => listOfficialNeighborhoods(), [])

  return (
    <section className={`${panelClassName} flex flex-col gap-4 p-6`}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700 md:col-span-2">
          Logradouro
          <input
            type="text"
            value={address.street ?? ''}
            onChange={(e) => onAddressChange({ ...address, street: e.target.value })}
            className={adminInputClassName}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Número
          <input
            type="text"
            value={address.number}
            onChange={(e) => onAddressChange({ ...address, number: e.target.value })}
            className={adminInputClassName}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Bairro
          <AdminSelect
            value={address.neighborhood ?? ''}
            onChange={(e) => onAddressChange({ ...address, neighborhood: e.target.value })}
          >
            <option value="">Não informado</option>
            {neighborhoods.map((n) => (
              <option key={n.id} value={n.nome}>
                {n.nome}
              </option>
            ))}
          </AdminSelect>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          CEP
          <input
            type="text"
            value={address.zipCode ?? ''}
            onChange={(e) => onAddressChange({ ...address, zipCode: e.target.value })}
            placeholder="76800-000"
            className={adminInputClassName}
          />
        </label>
      </div>

      <LazyCoordinatePicker value={coordinates} onChange={onCoordinatesChange} />
    </section>
  )
}
