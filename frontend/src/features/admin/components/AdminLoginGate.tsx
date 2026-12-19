import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import { Link } from 'react-router'

import { BrandLogo } from '@/components/ui/BrandLogo'
import { buttonClassName, panelClassName } from '@/components/ui/styles'
import { verifyAndUnlockAdmin } from '@/features/admin/adminAuth'

interface AdminLoginGateProps {
  onUnlock: () => void
}

export function AdminLoginGate({ onUnlock }: AdminLoginGateProps) {
  const [keyInput, setKeyInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    const result = await verifyAndUnlockAdmin(keyInput)
    setSubmitting(false)

    if (result.ok) {
      setKeyInput('')
      onUnlock()
      return
    }

    setError(result.error ?? 'Chave de acesso incorreta. Tente novamente.')
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-linear-to-br from-brand-light/50 via-white to-[#f6f7fb] px-4">
      <div className={`${panelClassName} w-full max-w-md p-6 sm:p-8`}>
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="mt-4 text-xl font-extrabold text-gray-900">Painel Administrativo</h1>
          <p className="mt-1 text-sm text-gray-500">
            Área restrita da equipe. Informe sua chave para gerenciar locais e eventos.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-gray-700">
            <span className="flex items-center gap-1.5">
              <Lock className="size-3.5 text-brand" aria-hidden="true" />
              Chave de acesso
            </span>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Digite a chave da equipe"
              autoComplete="current-password"
              disabled={submitting}
              className="h-11 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-normal text-gray-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`${buttonClassName({ variant: 'primary', size: 'lg' })} disabled:opacity-60`}
          >
            {submitting ? 'Validando...' : 'Entrar no painel'}
          </button>

          <Link
            to="/"
            className="mt-1 text-center text-xs font-semibold text-gray-500 transition-colors hover:text-brand"
          >
            Voltar para o site
          </Link>
        </form>
      </div>
    </div>
  )
}
