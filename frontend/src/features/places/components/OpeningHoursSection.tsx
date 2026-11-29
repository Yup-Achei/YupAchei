import { ChevronDown } from 'lucide-react'

import { sectionTitleClassName } from '@/components/ui/styles'
import { getTodayWeekday } from '@/features/places/openingStatus'
import type { Place, Weekday } from '@/features/places/places'

const weekdayNames: Record<Weekday, string> = {
  seg: 'Segunda',
  ter: 'Terça',
  qua: 'Quarta',
  qui: 'Quinta',
  sex: 'Sexta',
  sab: 'Sábado',
  dom: 'Domingo',
}

function hoursOf(place: Place, dia: Weekday): string {
  if (place.aberto24h) {
    return 'Aberto 24h'
  }

  const horario = place.horarios.find((item) => item.dia === dia)

  return horario ? `${horario.abre} – ${horario.fecha}` : 'Fechado'
}

function WeekTable({ place }: { place: Place }) {
  return (
    <table
      aria-labelledby="horarios-de-funcionamento"
      className="w-full text-sm"
    >
      <tbody className="divide-y divide-gray-100">
        {(Object.keys(weekdayNames) as Weekday[]).map((dia) => {
          const hours = hoursOf(place, dia)

          return (
            <tr key={dia}>
              <th
                scope="row"
                className="py-2 text-left font-semibold text-gray-700"
              >
                {weekdayNames[dia]}
              </th>
              <td
                className={`py-2 text-right ${hours === 'Fechado' ? 'text-gray-500' : 'text-gray-600'}`}
              >
                {hours}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

interface OpeningHoursSectionProps {
  place: Place
  /** Mostra só o dia de hoje, com a semana inteira recolhida (celular). */
  collapsible?: boolean
}

export function OpeningHoursSection({
  place,
  collapsible = false,
}: OpeningHoursSectionProps) {
  const hasSchedule = place.aberto24h || place.horarios.length > 0
  const today = getTodayWeekday()

  return (
    <section
      aria-labelledby="horarios-de-funcionamento"
      className="flex flex-col gap-3"
    >
      <h2
        id="horarios-de-funcionamento"
        className={sectionTitleClassName}
      >
        Horários de funcionamento
      </h2>

      {!hasSchedule && (
        <p className="text-sm text-gray-500">Horários não informados.</p>
      )}

      {hasSchedule && !collapsible && <WeekTable place={place} />}

      {hasSchedule && collapsible && (
        <>
          <p className="flex justify-between gap-3 text-sm">
            <span className="font-semibold text-gray-700">
              Hoje ({weekdayNames[today]})
            </span>
            <span className="text-gray-600">{hoursOf(place, today)}</span>
          </p>

          {/* <details> nativo: já funciona por teclado e leitor de tela. */}
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-xl border border-gray-100 px-3 text-sm font-bold text-brand [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Ver a semana</span>
              <span className="hidden group-open:inline">Ocultar a semana</span>
              <ChevronDown
                className="size-4 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="pt-2">
              <WeekTable place={place} />
            </div>
          </details>
        </>
      )}

      {place.observacoes && (
        <p className="rounded-xl bg-brand-light px-3 py-2 text-xs leading-relaxed text-gray-700">
          {place.observacoes}
        </p>
      )}
    </section>
  )
}
