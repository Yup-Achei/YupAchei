import {
  Bot,
  Calendar,
  Heart,
  Home,
  Search,
  ShieldCheck,
  User,
  UserCheck,
  type LucideIcon,
} from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'

import { CitySelect } from '@/components/layout/CitySelect'
import { BrandLogo } from '@/components/ui/BrandLogo'

interface NavItem {
  label: string
  icon: LucideIcon
  /** Sem `to`, o item ainda não tem página (fora do MVP) e fica inerte. */
  to?: string
}

const navItems: NavItem[] = [
  { label: 'Início', icon: Home, to: '/' },
  { label: 'Eventos', icon: Calendar, to: '/eventos' },
  { label: 'Favoritos', icon: Heart, to: '/favoritos' },
  { label: 'Yupy AI', icon: Bot },
  { label: 'Seguindo', icon: UserCheck },
  { label: 'Perfil', icon: User },
]

export function AppLayout() {
  const location = useLocation()

  return (
    <div className="flex min-h-dvh flex-col bg-gray-50/50 text-gray-900">
      {/* Cabeçalho do App / PWA */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 lg:max-w-6xl xl:max-w-7xl">
          <Link to="/" className="flex shrink-0 items-center gap-1">
            <BrandLogo />

            {/* Texto com cores distintas: Yup em #1e1b4b e Achei em text-brand */}
            <span className="sr-only">YupAchei</span>
            <span
              aria-hidden="true"
              className="text-xl font-extrabold tracking-tighter text-[#1e1b4b]"
            >
              Yup<span className="text-brand">Achei</span>
            </span>
          </Link>

          {/* Navegação do desktop: a barra inferior só existe no mobile */}
          <nav
            aria-label="Principal (desktop)"
            className="hidden items-center gap-1 md:flex lg:gap-2"
          >
            {navItems.map(({ label, icon: Icon, to }) =>
              to ? (
                <NavLink
                  key={label}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors lg:px-3.5 ${
                      isActive
                        ? 'bg-brand-light text-brand'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  {/* Entre md e lg não há espaço para ícone + texto ao lado da cidade e da busca. */}
                  <Icon className="hidden size-4 lg:block" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ) : (
                <button
                  key={label}
                  type="button"
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-600 lg:px-3.5"
                >
                  <Icon className="hidden size-4 lg:block" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ),
            )}
          </nav>

          <div className="flex min-w-0 items-center gap-2">
            {/* Seletor de Cidade/Estado (menu próprio, altura h-8) */}
            <CitySelect />

            {/* Atalho de Busca com altura sincronizada (size-8) */}
            <NavLink
              to="/busca"
              aria-label="Buscar"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gray-200/80 bg-white text-gray-600 shadow-2xs transition-colors hover:bg-gray-50 hover:text-brand"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Buscar</span>
            </NavLink>

            {/* Atalho para o painel administrativo exibido apenas em desenvolvimento */}
            {import.meta.env.DEV && (
              <Link
                to="/admin"
                title="Painel Administrativo (visível apenas em desenvolvimento)"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-brand/25 bg-brand-light px-2.5 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white"
              >
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Conteúdo Principal: o padding fica fora do max-w, igual ao cabeçalho */}
      <main className="w-full flex-1 px-4 py-4 pb-24 sm:px-6 sm:py-6 md:pb-12 lg:px-8 lg:py-8">
        {/* A chave pelo caminho reinicia a entrada suave a cada troca de tela (não a cada filtro). */}
        <div
          key={location.pathname}
          className="mx-auto w-full max-w-4xl animate-fade-in lg:max-w-6xl xl:max-w-7xl"
        >
          <Outlet />
        </div>
      </main>

      {/* Barra de Navegação Inferior (BottomNav): somente mobile / telas pequenas */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-100 bg-white/95 pb-safe shadow-lg backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-6 items-center px-1">
          {navItems.map(({ label, icon: Icon, to }) =>
            to ? (
              <NavLink
                key={label}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'font-bold text-brand'
                      : 'text-gray-500 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </NavLink>
            ) : (
              <button
                key={label}
                type="button"
                className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-gray-500 transition-colors hover:text-gray-600"
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            ),
          )}
        </div>
      </nav>

      {/* Tela nova abre no topo; "voltar" retorna à posição anterior. */}
      <ScrollRestoration />
    </div>
  )
}
