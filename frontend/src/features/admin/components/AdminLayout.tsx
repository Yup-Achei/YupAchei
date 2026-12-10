import { useEffect, useState, type FormEvent } from 'react'
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'

import { buttonClassName, panelClassName } from '@/components/ui/styles'
import { isAdminUnlocked, lockAdmin, unlockAdmin } from '@/features/admin/adminAuth'
import { subscribeAdminToast } from '@/features/admin/adminToast'

const navGroups = [
  {
    label: 'Geral',
    items: [{ to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Catálogo',
    items: [
      { to: '/admin/locais', label: 'Locais', icon: MapPin, end: false },
      { to: '/admin/eventos', label: 'Eventos', icon: Calendar, end: false },
    ],
  },
] as const

interface BreadcrumbItem {
  label: string
  to?: string
}

function getBreadcrumb(pathname: string): BreadcrumbItem[] {
  if (pathname === '/admin' || pathname === '/admin/') {
    return [{ label: 'Painel', to: '/admin' }, { label: 'Visão geral' }]
  }
  if (pathname === '/admin/locais') {
    return [{ label: 'Painel', to: '/admin' }, { label: 'Locais' }]
  }
  if (pathname === '/admin/locais/novo') {
    return [
      { label: 'Painel', to: '/admin' },
      { label: 'Locais', to: '/admin/locais' },
      { label: 'Novo local' },
    ]
  }
  if (pathname.startsWith('/admin/locais/') && pathname.endsWith('/editar')) {
    return [
      { label: 'Painel', to: '/admin' },
      { label: 'Locais', to: '/admin/locais' },
      { label: 'Editar local' },
    ]
  }
  if (pathname === '/admin/eventos') {
    return [{ label: 'Painel', to: '/admin' }, { label: 'Eventos' }]
  }
  if (pathname === '/admin/eventos/novo') {
    return [
      { label: 'Painel', to: '/admin' },
      { label: 'Eventos', to: '/admin/eventos' },
      { label: 'Novo evento' },
    ]
  }
  if (pathname.startsWith('/admin/eventos/') && pathname.endsWith('/editar')) {
    return [
      { label: 'Painel', to: '/admin' },
      { label: 'Eventos', to: '/admin/eventos' },
      { label: 'Editar evento' },
    ]
  }
  return [{ label: 'Painel' }]
}

function BrandMark() {
  return (
    <svg viewBox="0 0 60 60" className="size-9 shrink-0" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="yupAdminGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9d4edd" />
          <stop offset="100%" stopColor="#7209b7" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="48" height="48" rx="14" fill="url(#yupAdminGrad)" />
      <path
        d="M30 16C24.477 16 20 20.477 20 26C20 33 30 44 30 44C30 44 40 33 40 26C40 20.477 35.523 16 30 16ZM30 30C27.79 30 26 28.21 26 26C26 23.79 27.79 22 30 22C32.21 22 34 23.79 34 26C34 28.21 32.21 30 30 30Z"
        fill="white"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  )
}

export function AdminLayout() {
  const location = useLocation()
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminUnlocked())
  const [keyInput, setKeyInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    let timerId: number | undefined
    const unsubscribe = subscribeAdminToast(({ message }) => {
      setToastMessage(message)
      window.clearTimeout(timerId)
      timerId = window.setTimeout(() => setToastMessage(null), 3200)
    })
    return () => {
      window.clearTimeout(timerId)
      unsubscribe()
    }
  }, [])

  function handleUnlock(event: FormEvent) {
    event.preventDefault()
    if (unlockAdmin(keyInput)) {
      setUnlocked(true)
      setError(null)
      setKeyInput('')
      return
    }
    setError('Chave de acesso incorreta. Tente novamente.')
  }

  function handleLock() {
    lockAdmin()
    setUnlocked(false)
    setError(null)
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-linear-to-br from-brand-light/50 via-white to-[#f6f7fb] px-4">
        <div className={`${panelClassName} w-full max-w-md p-6 sm:p-8`}>
          <div className="mb-6 flex flex-col items-center text-center">
            <BrandMark />
            <h1 className="mt-4 text-xl font-extrabold text-gray-900">Painel Administrativo</h1>
            <p className="mt-1 text-sm text-gray-500">
              Área restrita da equipe. Informe sua chave para gerenciar locais e eventos.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="flex flex-col gap-4">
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
                className="h-11 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-normal text-gray-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button type="submit" className={buttonClassName({ variant: 'primary', size: 'lg' })}>
              Entrar no painel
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

  const breadcrumbs = getBreadcrumb(location.pathname)

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2"
          >
            <BrandMark />
            <div className="flex flex-col">
              <span className="text-lg leading-none font-extrabold tracking-tighter text-white">
                Yup<span className="text-[#b794f4]">Achei</span>
              </span>
              <span className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-300/70">
                Admin
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fechar menu"
            className="rounded-lg p-1.5 text-indigo-200 hover:bg-white/10 lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navegação administrativa" className="flex flex-col gap-5">
          {navGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-indigo-300/55">
                {group.label}
              </span>
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-white/12 font-bold text-white before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r-full before:bg-[#b794f4]'
                        : 'font-semibold text-indigo-100/75 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`size-4 shrink-0 ${isActive ? 'text-[#c084fc]' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}

          <div className="flex flex-col gap-1">
            <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-indigo-300/55">
              Em breve
            </span>
            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-indigo-300/45">
              <span className="flex items-center gap-2.5">
                <Layers className="size-4 shrink-0" aria-hidden="true" />
                <span>Novos módulos</span>
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-indigo-200/70">
                Breve
              </span>
            </div>
          </div>
        </nav>
      </div>

      <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-100/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          <span>Ver site público</span>
        </Link>
        <button
          type="button"
          onClick={handleLock}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-indigo-100/75 transition-colors hover:bg-red-500/15 hover:text-red-300"
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          <span>Sair do painel</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-dvh bg-[#f6f5fa] text-gray-900">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 bg-linear-to-b from-[#1e1b4b] to-[#16133a] lg:block">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 bg-linear-to-b from-[#1e1b4b] to-[#16133a] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[#e5def8] bg-[#f3f0fc]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menu administrativo"
                className="rounded-lg p-1.5 text-[#1e1b4b]/75 hover:bg-brand/10 lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>

              <nav aria-label="Caminho atual" className="flex items-center gap-1.5 text-xs sm:text-sm">
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1
                  return (
                    <span key={crumb.label} className="flex items-center gap-1.5">
                      {index > 0 && (
                        <ChevronRight className="size-3.5 text-[#1e1b4b]/35" aria-hidden="true" />
                      )}
                      {crumb.to && !isLast ? (
                        <Link
                          to={crumb.to}
                          className="font-medium text-[#1e1b4b]/65 transition-colors hover:text-brand"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className={isLast ? 'font-bold text-[#1e1b4b]' : 'font-medium text-[#1e1b4b]/65'}>
                          {crumb.label}
                        </span>
                      )}
                    </span>
                  )
                })}
              </nav>
            </div>

            <span className="hidden rounded-full border border-brand/15 bg-white px-3 py-1 text-[11px] font-bold text-brand shadow-2xs sm:inline-flex">
              Equipe YupAchei
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-2xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white shadow-lg"
        >
          <CheckCircle2 className="size-4 text-emerald-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
