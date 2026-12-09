import { ChevronLeft, ChevronRight } from 'lucide-react'

import { buttonClassName } from '@/components/ui/styles'

interface AdminPaginationProps {
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (nextPage: number) => void
}

export function AdminPagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalItems <= pageSize) {
    return null
  }

  const startItem = (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalItems)
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-xs"
    >
      <p className="text-xs font-medium text-gray-500">
        Mostrando <span className="font-bold text-gray-800">{startItem}–{endItem}</span> de{' '}
        <span className="font-bold text-gray-800">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
          className={`${buttonClassName({ variant: 'outline', size: 'sm', iconOnly: true })} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`size-8 rounded-full text-xs font-bold transition-colors ${
              p === page
                ? 'bg-brand text-white shadow-xs'
                : 'text-gray-600 hover:bg-brand-light hover:text-brand'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Próxima página"
          className={`${buttonClassName({ variant: 'outline', size: 'sm', iconOnly: true })} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
