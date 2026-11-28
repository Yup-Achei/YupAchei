import { describe, expect, it } from 'vitest'

import {
  formatEventPrice,
  formatEventSchedule,
  formatEventShortDateTime,
} from '@/features/events/eventFormat'

const free = { gratuito: true, valorMinimo: null, moeda: 'BRL' as const }

describe('formatação de eventos', () => {
  it('mostra dia da semana e intervalo de horário no mesmo dia', () => {
    expect(
      formatEventSchedule({
        inicio: '2026-12-19T19:00:00-04:00',
        fim: '2026-12-19T21:30:00-04:00',
      }),
    ).toBe('Sábado, 19 de dezembro · 19:00 às 21:30')
  })

  it('trata festa que vira a madrugada como evento de um dia', () => {
    expect(
      formatEventSchedule({
        inicio: '2027-01-16T20:00:00-04:00',
        fim: '2027-01-17T01:00:00-04:00',
      }),
    ).toBe('Sábado, 16 de janeiro · 20:00 às 01:00')
  })

  it('mostra o período de eventos de vários dias', () => {
    expect(
      formatEventSchedule({
        inicio: '2026-12-29T09:00:00-04:00',
        fim: '2027-02-14T17:00:00-04:00',
      }),
    ).toBe('29/12 a 14/02 · a partir das 09:00')
  })

  it('usa o fuso de Porto Velho mesmo para horários em UTC', () => {
    expect(formatEventShortDateTime('2026-12-19T23:00:00Z')).toBe('19/12 · 19:00')
  })

  it('formata gratuito, valor inteiro, valor com centavos e valor não informado', () => {
    expect(formatEventPrice({ preco: free })).toBe('Gratuito')
    expect(formatEventPrice({ preco: { ...free, gratuito: false, valorMinimo: 20 } })).toBe(
      'A partir de R$ 20',
    )
    expect(formatEventPrice({ preco: { ...free, gratuito: false, valorMinimo: 30.5 } })).toBe(
      'A partir de R$ 30,50',
    )
    expect(formatEventPrice({ preco: { ...free, gratuito: false } })).toBe('Ingresso')
  })
})
