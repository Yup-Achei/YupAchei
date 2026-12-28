import { describe, expect, it } from 'vitest'

import {
  HOME_SECTION_LIMIT,
  selectIndicated,
  selectNightlife,
  selectOutdoor,
  selectTopRated,
} from '@/features/places/placeHighlights'
import { listPlaces } from '@/features/places/places'
import { emptySearchFilters, searchPlaces } from '@/features/places/placeSearch'

describe('destaques da Home', () => {
  const places = listPlaces()

  it('não repete nos melhores avaliados os cards de indicação da Home', () => {
    const shown = selectIndicated(places).slice(0, HOME_SECTION_LIMIT)

    expect(selectTopRated(places).filter((place) => shown.includes(place))).toEqual([])
  })

  it('com os dois filtros marcados, mostra as indicações avaliadas', () => {
    const results = searchPlaces(places, {
      ...emptySearchFilters,
      indicacao: true,
      avaliados: true,
    })

    expect(results).toEqual(selectIndicated(places).filter((place) => place.avaliacao.total > 0))
    expect(results.length).toBeGreaterThan(0)
  })

  it('os filtros temáticos trazem os mesmos itens e a mesma ordem das seções', () => {
    expect(searchPlaces(places, { ...emptySearchFilters, noturna: true })).toEqual(
      selectNightlife(places),
    )
    expect(searchPlaces(places, { ...emptySearchFilters, arlivre: true })).toEqual(
      selectOutdoor(places),
    )
  })
})
