import { AlertTriangle } from 'lucide-react'

import { buttonClassName, panelClassName } from '@/components/ui/styles'

interface AdminConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  onConfirm,
  onCancel,
}: AdminConfirmDialogProps) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-xs"
    >
      <div className={`${panelClassName} w-full max-w-md p-6 shadow-xl`}>
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="admin-confirm-title" className="text-base font-bold text-gray-900">
              {title}
            </h2>
            <p className="mt-1 text-sm text-gray-600">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={buttonClassName({ variant: 'outline', size: 'sm' })}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={buttonClassName({ variant: 'primary', size: 'sm' })}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
