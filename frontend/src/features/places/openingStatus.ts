import type { OpeningHours, Place, Weekday } from '@/features/places/places'

const dayOfWeekMap: Record<number, Weekday> = {
  0: 'dom',
  1: 'seg',
  2: 'ter',
  3: 'qua',
  4: 'qui',
  5: 'sex',
  6: 'sab',
}

export function getTodayWeekday(now = new Date()): Weekday {
  return dayOfWeekMap[now.getDay()]
}

export function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + (m || 0)
}

/** Fecha no dia seguinte (ex.: 18:00 às 02:00). */
export function crossesMidnight({ abre, fecha }: OpeningHours): boolean {
  return parseTimeToMinutes(fecha) <= parseTimeToMinutes(abre)
}

export interface PlaceOpenStatus {
  isOpen: boolean
  statusLabel: string
  hoursText: string
  /** Sem horário cadastrado: não dá para afirmar que está fechado. */
  isUnknown?: true
}

export function getPlaceOpenStatus(
  place: Place,
  now = new Date(),
): PlaceOpenStatus {
  if (place.aberto24h) {
    return {
      isOpen: true,
      statusLabel: 'Aberto agora',
      hoursText: 'Aberto 24h',
    }
  }

  if (!place.horarios || place.horarios.length === 0) {
    return {
      isOpen: false,
      statusLabel: 'Horário não informado',
      hoursText: 'Consulte horários',
      isUnknown: true,
    }
  }

  const todayWeekday = getTodayWeekday(now)
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  // De madrugada, quem ainda está valendo é o horário que começou ontem e virou a noite.
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const yesterdayWeekday = getTodayWeekday(yesterday)
  const overnight = place.horarios.find(
    (h) =>
      h.dia === yesterdayWeekday &&
      crossesMidnight(h) &&
      currentMinutes < parseTimeToMinutes(h.fecha),
  )

  if (overnight) {
    return {
      isOpen: true,
      statusLabel: 'Aberto agora',
      hoursText: `${overnight.abre} às ${overnight.fecha}`,
    }
  }

  const todaySchedule = place.horarios.find((h) => h.dia === todayWeekday)

  if (!todaySchedule) {
    const firstSchedule = place.horarios[0]
    return {
      isOpen: false,
      statusLabel: 'Fechado',
      hoursText: `${firstSchedule.abre} às ${firstSchedule.fecha}`,
    }
  }

  const hoursText = `${todaySchedule.abre} às ${todaySchedule.fecha}`
  const isOpen =
    currentMinutes >= parseTimeToMinutes(todaySchedule.abre) &&
    (crossesMidnight(todaySchedule) ||
      currentMinutes < parseTimeToMinutes(todaySchedule.fecha))

  return {
    isOpen,
    statusLabel: isOpen ? 'Aberto agora' : 'Fechado',
    hoursText,
  }
}
