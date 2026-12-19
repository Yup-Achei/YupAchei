import { useEffect, useState } from 'react'

import { findEvent, listEvents, type Event } from '@/features/events/events'
import { findPlace, listPlaces, type Place } from '@/features/places/places'
import { fetchEventByIdOrSlug, fetchEvents } from '@/services/eventsService'
import { fetchPlaceByIdOrSlug, fetchPlaces } from '@/services/placesService'

function isSamePlace(a: Place | null, b: Place | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return (
    a.id === b.id &&
    a.slug === b.slug &&
    a.nome === b.nome &&
    a.descricao === b.descricao &&
    a.status === b.status &&
    a.atualizadoEm === b.atualizadoEm &&
    a.imagens.principal === b.imagens.principal
  )
}

function isSameEvent(a: Event | null, b: Event | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return (
    a.id === b.id &&
    a.slug === b.slug &&
    a.titulo === b.titulo &&
    a.descricao === b.descricao &&
    a.status === b.status &&
    a.inicio === b.inicio &&
    a.fim === b.fim &&
    a.imagem === b.imagem
  )
}

function isSamePlaceList(a: readonly Place[], b: readonly Place[]): boolean {
  return a.length === b.length && a.every((item, idx) => isSamePlace(item, b[idx]))
}

function isSameEventList(a: readonly Event[], b: readonly Event[]): boolean {
  return a.length === b.length && a.every((item, idx) => isSameEvent(item, b[idx]))
}

export function usePlaces(): readonly Place[] {
  const [places, setPlaces] = useState<readonly Place[]>(() => listPlaces())

  useEffect(() => {
    const controller = new AbortController()

    fetchPlaces(undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setPlaces((prev) => (isSamePlaceList(prev, data) ? prev : data))
        }
      })
      .catch(() => undefined)

    return () => {
      controller.abort()
    }
  }, [])

  return places
}

export function useEvents(): readonly Event[] {
  const [events, setEvents] = useState<readonly Event[]>(() => listEvents())

  useEffect(() => {
    const controller = new AbortController()

    fetchEvents(undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setEvents((prev) => (isSameEventList(prev, data) ? prev : data))
        }
      })
      .catch(() => undefined)

    return () => {
      controller.abort()
    }
  }, [])

  return events
}

export function usePlace(idOrSlug: string): { place: Place | null; loading: boolean } {
  const [state, setState] = useState<{ key: string; place: Place | null; loading: boolean }>(() => {
    const initial = idOrSlug ? findPlace(idOrSlug) : null
    return { key: idOrSlug, place: initial, loading: Boolean(idOrSlug) && !initial }
  })

  useEffect(() => {
    if (!idOrSlug) return

    const controller = new AbortController()

    fetchPlaceByIdOrSlug(idOrSlug, controller.signal)
      .then((fetched) => {
        if (!controller.signal.aborted) {
          setState((prev) => {
            if (prev.key === idOrSlug && !prev.loading && isSamePlace(prev.place, fetched)) {
              return prev
            }
            return { key: idOrSlug, place: fetched, loading: false }
          })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          const fallback = findPlace(idOrSlug)
          setState((prev) => {
            if (prev.key === idOrSlug && !prev.loading && isSamePlace(prev.place, fallback)) {
              return prev
            }
            return { key: idOrSlug, place: fallback, loading: false }
          })
        }
      })

    return () => {
      controller.abort()
    }
  }, [idOrSlug])

  if (state.key !== idOrSlug) {
    const initial = idOrSlug ? findPlace(idOrSlug) : null
    return { place: initial, loading: Boolean(idOrSlug) && !initial }
  }

  return { place: state.place, loading: state.loading }
}

export function useEvent(idOrSlug: string): { event: Event | null; loading: boolean } {
  const [state, setState] = useState<{ key: string; event: Event | null; loading: boolean }>(() => {
    const initial = idOrSlug ? findEvent(idOrSlug) : null
    return { key: idOrSlug, event: initial, loading: Boolean(idOrSlug) && !initial }
  })

  useEffect(() => {
    if (!idOrSlug) return

    const controller = new AbortController()

    fetchEventByIdOrSlug(idOrSlug, controller.signal)
      .then((fetched) => {
        if (!controller.signal.aborted) {
          setState((prev) => {
            if (prev.key === idOrSlug && !prev.loading && isSameEvent(prev.event, fetched)) {
              return prev
            }
            return { key: idOrSlug, event: fetched, loading: false }
          })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          const fallback = findEvent(idOrSlug)
          setState((prev) => {
            if (prev.key === idOrSlug && !prev.loading && isSameEvent(prev.event, fallback)) {
              return prev
            }
            return { key: idOrSlug, event: fallback, loading: false }
          })
        }
      })

    return () => {
      controller.abort()
    }
  }, [idOrSlug])

  if (state.key !== idOrSlug) {
    const initial = idOrSlug ? findEvent(idOrSlug) : null
    return { event: initial, loading: Boolean(idOrSlug) && !initial }
  }

  return { event: state.event, loading: state.loading }
}
