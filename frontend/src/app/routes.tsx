import type { RouteObject } from 'react-router'

import { AppLayout } from '@/components/layout/AppLayout'

import { HomePage } from '@/pages/HomePage'
import { CategoryPage } from '@/pages/CategoryPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { EventDetailPage } from '@/pages/EventDetailPage'
import { EventsPage } from '@/pages/EventsPage'
import { FavoritesPage } from '@/pages/FavoritesPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceDetailPage } from '@/pages/PlaceDetailPage'
import { SearchPage } from '@/pages/SearchPage'

export const routes: RouteObject[] = [
  {
    path: '/admin',
    lazy: async () => ({
      Component: (await import('@/features/admin/components/AdminLayout')).AdminLayout,
    }),
    ErrorBoundary: ErrorPage,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminLobbyPage')).AdminLobbyPage,
        }),
      },
      {
        path: 'locais',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminPlacesPage')).AdminPlacesPage,
        }),
      },
      {
        path: 'locais/novo',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminPlaceFormPage')).AdminPlaceFormPage,
        }),
      },
      {
        path: 'locais/:id/editar',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminPlaceFormPage')).AdminPlaceFormPage,
        }),
      },
      {
        path: 'eventos',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminEventsPage')).AdminEventsPage,
        }),
      },
      {
        path: 'eventos/novo',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminEventFormPage')).AdminEventFormPage,
        }),
      },
      {
        path: 'eventos/:id/editar',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminEventFormPage')).AdminEventFormPage,
        }),
      },
    ],
  },
  {
    path: '/',
    Component: AppLayout,
    // Cobre falhas no próprio layout, quando não há cabeçalho nem menu para manter.
    ErrorBoundary: ErrorPage,
    children: [
      {
        // Falha em uma tela: o aviso aparece dentro do layout.
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, Component: HomePage },
          { path: '/categoria/:slug', Component: CategoryPage },
          { path: '/eventos', Component: EventsPage },
          { path: '/favoritos', Component: FavoritesPage },
          { path: '/evento/:id', Component: EventDetailPage },
          { path: '/local/:id', Component: PlaceDetailPage },
          { path: '/busca', Component: SearchPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]
