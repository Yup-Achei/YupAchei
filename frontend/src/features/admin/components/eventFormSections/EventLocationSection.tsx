import { useMemo } from 'react'

import { panelClassName } from '@/components/ui/styles'
import { adminButtonClassName, adminInputClassName } from '@/features/admin/adminStyles'
import { AdminSelect } from '@/features/admin/components/AdminListUi'
import { LazyCoordinatePicker } from '@/features/admin/components/LazyCoordinatePicker'
import { listOfficialNeighborhoods } from '@/features/neighborhoods/neighborhoods'
import type { FreeLocationDto, PlaceDto } from '@/types/api'

interface EventLocationSectionProps {
  locationMode: 'place' | 'free'
  placeId: string | null
  freeLocation: FreeLocationDto | null
  places: readonly PlaceDto[]
  onModeChange: (mode: 'place' | 'free') => void
  onPlaceChange: (placeId: string) => void
  onFreeLocationChange: (next: FreeLocationDto) => void
}

export function EventLocationSection({
  locationMode,
  placeId,
  freeLocation,
  places,
  onModeChange,
  onPlaceChange,
  onFreeLocationChange,
}: EventLocationSectionProps) {
  const neighborhoods = useMemo(() => listOfficialNeighborhoods(), [])

  const currentFree: FreeLocationDto = freeLocation ?? {
    name: '',
    addressText: '',
    neighborhood: '',
    coordinates: { lat: -8.7612, lng: -63.9039 },
  }

  return (
    <section className={`${panelClassName} flex flex-col gap-4 p-6`}>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onModeChange('place')}
          className={adminButtonClassName({
            variant: locationMode === 'place' ? 'primary' : 'outline',
            size: 'sm',
          })}
        >
          Vincular a local cadastrado
        </button>
        <button
          type="button"
          onClick={() => onModeChange('free')}
          className={adminButtonClassName({
            variant: locationMode === 'free' ? 'primary' : 'outline',
            size: 'sm',
          })}
        >
          Endereço avulso
        </button>
      </div>

      {locationMode === 'place' ? (
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Local cadastrado
          <AdminSelect
            value={placeId ?? ''}
            onChange={(e) => onPlaceChange(e.target.value)}
          >
            <option value="">Selecione um local...</option>
            {places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.address.neighborhood ?? 'Sem bairro'})
              </option>
            ))}
          </AdminSelect>
        </label>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Nome do local avulso *
              <input
                type="text"
                value={currentFree.name}
                onChange={(e) =>
                  onFreeLocationChange({ ...currentFree, name: e.target.value })
                }
                className={adminInputClassName}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Endereço resumido
              <input
                type="text"
                value={currentFree.addressText ?? ''}
                onChange={(e) =>
                  onFreeLocationChange({ ...currentFree, addressText: e.target.value })
                }
                className={adminInputClassName}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
              Bairro
              <AdminSelect
                value={currentFree.neighborhood ?? ''}
                onChange={(e) =>
                  onFreeLocationChange({ ...currentFree, neighborhood: e.target.value })
                }
              >
                <option value="">Não informado</option>
                {neighborhoods.map((n) => (
                  <option key={n.id} value={n.nome}>
                    {n.nome}
                  </option>
                ))}
              </AdminSelect>
            </label>
          </div>

          <LazyCoordinatePicker
            value={currentFree.coordinates}
            onChange={(coordinates) =>
              onFreeLocationChange({ ...currentFree, coordinates })
            }
          />
        </div>
      )}
    </section>
  )
}
