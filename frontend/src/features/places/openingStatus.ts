import type { Place, Weekday } from '@/features/places/places'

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

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + (m || 0)
}

export interface PlaceOpenStatus {
  isOpen: boolean
  statusLabel: string
  hoursText: string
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
      statusLabel: 'Fechado',
      hoursText: 'Consulte horários',
    }
  }

  const todayWeekday = getTodayWeekday(now)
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
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const startMinutes = parseTimeToMinutes(todaySchedule.abre)
  const endMinutes = parseTimeToMinutes(todaySchedule.fecha)

  let isOpen = false
  if (endMinutes > startMinutes) {
    isOpen = currentMinutes >= startMinutes && currentMinutes < endMinutes
  } else {
    // Caso de horário que vira a noite (ex: 18:00 às 02:00)
    isOpen = currentMinutes >= startMinutes || currentMinutes < endMinutes
  }

  return {
    isOpen,
    statusLabel: isOpen ? 'Aberto agora' : 'Fechado',
    hoursText,
  }
}
