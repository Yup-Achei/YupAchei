import type { RouteObject } from 'react-router'

import { AppLayout } from '@/components/layout/AppLayout'

import { HomePage } from '@/pages/HomePage'
import { CategoryPage } from '@/pages/CategoryPage'
import { EventDetailPage } from '@/pages/EventDetailPage'
import { EventsPage } from '@/pages/EventsPage'
import { FavoritesPage } from '@/pages/FavoritesPage'
import { PlaceDetailPage } from '@/pages/PlaceDetailPage'
import { SearchPage } from '@/pages/SearchPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: AppLayout,
    children: [
      { index: true, Component: HomePage },
      { path: '/categoria/:slug', Component: CategoryPage },
      { path: '/eventos', Component: EventsPage },
      { path: '/favoritos', Component: FavoritesPage },
      { path: '/evento/:id', Component: EventDetailPage },
      { path: '/local/:id', Component: PlaceDetailPage },
      { path: '/busca', Component: SearchPage },
    ]
  }
]
