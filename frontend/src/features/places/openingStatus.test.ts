import { describe, expect, it } from 'vitest'

import { getPlaceOpenStatus } from '@/features/places/openingStatus'
import { listPlaces, type OpeningHours, type Place } from '@/features/places/places'

const base = listPlaces()[0]

function placeWith(horarios: OpeningHours[]): Place {
  return { ...base, aberto24h: false, horarios }
}

// 05/12/2026 é sábado; 06/12/2026 é domingo.
const saturdayNight = new Date(2026, 11, 5, 23, 0)
const sundayEarly = new Date(2026, 11, 6, 1, 0)

describe('horário que vira a noite', () => {
  const saturdayOnly = placeWith([{ dia: 'sab', abre: '18:00', fecha: '02:00' }])

  it('está aberto antes da meia-noite', () => {
    expect(getPlaceOpenStatus(saturdayOnly, saturdayNight).isOpen).toBe(true)
  })

  it('continua aberto de madrugada, mesmo sem horário no dia seguinte', () => {
    expect(getPlaceOpenStatus(saturdayOnly, sundayEarly)).toEqual({
      isOpen: true,
      statusLabel: 'Aberto agora',
      hoursText: '18:00 às 02:00',
    })
  })

  it('fecha na hora marcada', () => {
    expect(getPlaceOpenStatus(saturdayOnly, new Date(2026, 11, 6, 2, 0)).isOpen).toBe(false)
  })

  it('não abre de madrugada por causa do horário que só começa à noite', () => {
    const sundayOnly = placeWith([{ dia: 'dom', abre: '18:00', fecha: '02:00' }])

    expect(getPlaceOpenStatus(sundayOnly, sundayEarly).isOpen).toBe(false)
  })
})

describe('local sem horário cadastrado', () => {
  it('não afirma que está fechado', () => {
    expect(getPlaceOpenStatus(placeWith([]), saturdayNight)).toMatchObject({
      isOpen: false,
      isUnknown: true,
      statusLabel: 'Horário não informado',
    })
  })
})
