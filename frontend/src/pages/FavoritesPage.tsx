import { Heart } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { ContentTypeTabs, type ContentTypeTab } from '@/components/ContentTypeTabs'
import { EmptyState, type EmptyStateAction } from '@/components/ui/EmptyState'
import { cardGridClassName, pageClassName } from '@/components/ui/styles'
import { EventCard } from '@/features/events/components/EventCard'
import { resolveFavorites, type FavoriteItem } from '@/features/favorites/resolveFavorites'
import { useFavorites } from '@/features/favorites/useFavorites'
import { PlaceCard } from '@/features/places/components/PlaceCard'
import { useEvents, usePlaces } from '@/hooks/useCatalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type FavoritesTab = 'todos' | 'lugares' | 'eventos'

const emptyMessages: Record<FavoritesTab, string> = {
  todos: 'Toque no coração de um lugar ou evento para guardar aqui.',
  lugares: 'Nenhum lugar favoritado ainda.',
  eventos: 'Nenhum evento favoritado ainda.',
}

const exploreAction: EmptyStateAction = { label: 'Explorar lugares', to: '/' }
const eventsAction: EmptyStateAction = { label: 'Ver eventos', to: '/eventos' }

const emptyActions: Record<FavoritesTab, EmptyStateAction[]> = {
  todos: [exploreAction, { ...eventsAction, variant: 'soft' }],
  lugares: [exploreAction],
  eventos: [eventsAction],
}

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
  const places = usePlaces()
  const events = useEvents()
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tipo')
  const activeTab: FavoritesTab = rawTab === 'lugares' || rawTab === 'eventos' ? rawTab : 'todos'

  const items = resolveFavorites(entries, undefined, places, events)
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
    <div className={pageClassName}>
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
        <EmptyState
          icon={Heart}
          title={items.length === 0 ? 'Você ainda não tem favoritos' : 'Nada por aqui'}
          message={emptyMessages[activeTab]}
          actions={emptyActions[activeTab]}
        />
      ) : (
        <ul className={`${cardGridClassName} lg:grid-cols-4`}>
          {visible.map((item) => (
            <li key={`${item.tipo}-${item.id}`}>
              {item.tipo === 'local' ? (
                <PlaceCard place={item.place} />
              ) : (
                <EventCard event={item.event} places={places} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
