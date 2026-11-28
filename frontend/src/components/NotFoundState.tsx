import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

interface NotFoundStateProps {
  icon: LucideIcon
  title: string
  message: string
  actionLabel: string
  actionTo: string
}

/** Aviso de conteúdo inexistente (local, evento), com um caminho de volta. */
export function NotFoundState({
  icon: Icon,
  title,
  message,
  actionLabel,
  actionTo,
}: NotFoundStateProps) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-3xl border border-gray-100 bg-white px-6 py-12 text-center shadow-xs">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h1 className="text-lg font-extrabold text-gray-900">{title}</h1>
      <p className="max-w-xs text-sm text-gray-500">{message}</p>
      <Link
        to={actionTo}
        className="mt-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
      >
        {actionLabel}
      </Link>
    </section>
  )
}
