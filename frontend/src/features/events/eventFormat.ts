import type { Event } from '@/features/events/events'

const TIME_ZONE = 'America/Porto_Velho'

const weekdayDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const dayKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Data curta e horário de início, como nos cards: "19/12 · 19:00". */
export function formatEventShortDateTime(iso: string): string {
  const date = new Date(iso)
  return `${shortDateFormatter.format(date)} · ${timeFormatter.format(date)}`
}

/**
 * Quando acontece o evento, no fuso de Porto Velho.
 * Mesmo dia (ou virando a madrugada): "Sábado, 19 de dezembro · 19:00 às 21:30".
 * Vários dias: "29/12 a 14/02 · a partir das 09:00".
 */
export function formatEventSchedule(event: Pick<Event, 'inicio' | 'fim'>): string {
  const start = new Date(event.inicio)
  const end = new Date(event.fim)
  const startTime = timeFormatter.format(start)
  const endTime = timeFormatter.format(end)

  const durationHours = (end.getTime() - start.getTime()) / 3_600_000
  const sameDay = dayKeyFormatter.format(start) === dayKeyFormatter.format(end)

  // Festa que termina de madrugada continua sendo um evento de um dia.
  if (sameDay || durationHours < 24) {
    return `${capitalize(weekdayDateFormatter.format(start))} · ${startTime} às ${endTime}`
  }

  return `${shortDateFormatter.format(start)} a ${shortDateFormatter.format(end)} · a partir das ${startTime}`
}

function formatMoney(value: number): string {
  const decimals = Number.isInteger(value) ? 0 : 2
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** "Gratuito", "A partir de R$ 20" (ou "R$ 30,50") e "Ingresso" quando o valor não foi informado. */
export function formatEventPrice(event: Pick<Event, 'preco'>): string {
  if (event.preco.gratuito) {
    return 'Gratuito'
  }

  if (event.preco.valorMinimo !== null) {
    return `A partir de R$ ${formatMoney(event.preco.valorMinimo)}`
  }

  return 'Ingresso'
}
