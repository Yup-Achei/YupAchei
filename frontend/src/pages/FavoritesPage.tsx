import { Heart } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { ContentTypeTabs, type ContentTypeTab } from '@/components/ContentTypeTabs'
import { EventCard } from '@/features/events/components/EventCard'
import { resolveFavorites, type FavoriteItem } from '@/features/favorites/resolveFavorites'
import { useFavorites } from '@/features/favorites/useFavorites'
import { PlaceCard } from '@/features/places/components/PlaceCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type FavoritesTab = 'todos' | 'lugares' | 'eventos'

const emptyMessages: Record<FavoritesTab, string> = {
  todos: 'Toque no coração de um lugar ou evento para guardar aqui.',
  lugares: 'Nenhum lugar favoritado ainda.',
  eventos: 'Nenhum evento favoritado ainda.',
}

const actionLink =
  'rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm'

function formatFavoritesCount(count: number): string {
  return `${count} ${count === 1 ? 'favorito' : 'favoritos'}`
}

function matchesTab(item: FavoriteItem, tab: FavoritesTab): boolean {
  if (tab === 'lugares') {
    return item.tipo === 'local'
  }
  if (tab === 'eventos') {
    return item.tipo === 'evento'
  }
  return true
}

export function FavoritesPage() {
  useDocumentTitle('Meus Favoritos')

  const { entries } = useFavorites()
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tipo')
  const activeTab: FavoritesTab = rawTab === 'lugares' || rawTab === 'eventos' ? rawTab : 'todos'

  const items = resolveFavorites(entries)
  const visible = items.filter((item) => matchesTab(item, activeTab))

  const tabs: ContentTypeTab<FavoritesTab>[] = [
    { value: 'todos', label: 'Todos', count: items.length },
    { value: 'lugares', label: 'Lugares', count: items.filter((item) => item.tipo === 'local').length },
    { value: 'eventos', label: 'Eventos', count: items.filter((item) => item.tipo === 'evento').length },
  ]

  function changeTab(tab: FavoritesTab) {
    setSearchParams(tab === 'todos' ? {} : { tipo: tab }, {
      replace: true,
      preventScrollReset: true,
    })
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <header className="flex items-end justify-between gap-3 px-1">
        <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Meus Favoritos</h1>
        <span className="pb-1 text-xs font-semibold text-gray-500 sm:text-sm">
          {formatFavoritesCount(items.length)}
        </span>
      </header>

      <ContentTypeTabs
        tabs={tabs}
        active={activeTab}
        onChange={changeTab}
        label="Tipo de favorito"
      />

      {visible.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
            <Heart className="size-6" aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold text-gray-900">
            {items.length === 0 ? 'Você ainda não tem favoritos' : 'Nada por aqui'}
          </h2>
          <p className="max-w-xs text-sm text-gray-500">{emptyMessages[activeTab]}</p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            {activeTab !== 'eventos' && (
              <Link to="/" className={`${actionLink} bg-brand text-white hover:bg-brand-hover`}>
                Explorar lugares
              </Link>
            )}
            {activeTab !== 'lugares' && (
              <Link
                to="/eventos"
                className={`${actionLink} bg-brand-light text-brand hover:bg-brand hover:text-white`}
              >
                Ver eventos
              </Link>
            )}
          </div>
        </section>
      ) : (
        <ul className="grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {visible.map((item) => (
            <li key={`${item.tipo}-${item.id}`}>
              {item.tipo === 'local' ? <PlaceCard place={item.place} /> : <EventCard event={item.event} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
