import { lazy, Suspense } from 'react'

import type { CoordinatesDto } from '@/types/api'

const AdminCoordinatePicker = lazy(() =>
  import('@/features/admin/components/AdminCoordinatePicker').then((m) => ({
    default: m.AdminCoordinatePicker,
  })),
)

interface LazyCoordinatePickerProps {
  value: CoordinatesDto
  onChange: (coords: CoordinatesDto) => void
  label?: string
}

export function LazyCoordinatePicker(props: LazyCoordinatePickerProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-56 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 text-xs font-medium text-gray-500">
          Carregando mapa...
        </div>
      }
    >
      <AdminCoordinatePicker {...props} />
    </Suspense>
  )
}
