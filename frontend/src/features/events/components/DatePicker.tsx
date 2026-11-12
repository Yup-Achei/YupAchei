import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

interface DatePickerProps {
  value: string
  onChange: (nextDate: string) => void
}

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] as const

const portoVelhoTodayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Porto_Velho',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const monthTitleFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function getTodayIso(): string {
  return portoVelhoTodayFormatter.format(new Date())
}

function parseIsoParts(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month: month - 1, day }
}

function toIsoDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

function buildCalendarDays(year: number, month: number): (string | null)[] {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const totalDays = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

  const cells: (string | null)[] = Array.from({ length: firstWeekday }, () => null)

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(toIsoDate(year, month, day))
  }

  return cells
}

export function DatePicker({ value, onChange }: DatePickerProps) {
  const hasSelectedDate = isIsoDate(value)
  const todayIso = getTodayIso()
  const initialRefDate = hasSelectedDate ? value : todayIso
  const initialParts = parseIsoParts(initialRefDate)

  const [open, setOpen] = useState(false)
  const [viewMonth, setViewMonth] = useState({
    year: initialParts.year,
    month: initialParts.month,
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const dialogId = useId()

  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  function toggleOpen() {
    if (!open) {
      const target = hasSelectedDate ? value : getTodayIso()
      const parts = parseIsoParts(target)
      setViewMonth({ year: parts.year, month: parts.month })
    }
    setOpen((current) => !current)
  }

  function shiftMonth(delta: number) {
    setViewMonth((current) => {
      const next = new Date(Date.UTC(current.year, current.month + delta, 1))
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() }
    })
  }

  function selectDate(nextDate: string) {
    onChange(nextDate)
    setOpen(false)
  }

  const monthLabel = monthTitleFormatter.format(
    new Date(Date.UTC(viewMonth.year, viewMonth.month, 1)),
  )
  const days = buildCalendarDays(viewMonth.year, viewMonth.month)

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Data"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={toggleOpen}
        className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none ${
          hasSelectedDate
            ? 'bg-brand font-bold text-white shadow-xs'
            : open
              ? 'bg-brand-light font-semibold text-brand'
              : 'bg-gray-100/90 font-semibold text-gray-700 hover:bg-gray-200/70 hover:text-gray-900'
        }`}
      >
        <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{hasSelectedDate ? formatDisplayDate(value) : 'Escolher data'}</span>
      </button>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-label="Selecionar data"
          className="absolute left-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-3.5 shadow-xl md:right-0 md:left-auto"
        >
          {/* Cabeçalho do mês */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-gray-900 capitalize">
              {monthLabel}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Mês anterior"
                onClick={() => shiftMonth(-1)}
                className="flex size-7 items-center justify-center rounded-full border border-gray-100 text-gray-600 transition-colors hover:border-brand/40 hover:bg-brand-light hover:text-brand"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Próximo mês"
                onClick={() => shiftMonth(1)}
                className="flex size-7 items-center justify-center rounded-full border border-gray-100 text-gray-600 transition-colors hover:border-brand/40 hover:bg-brand-light hover:text-brand"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Dias da semana */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day, index) => (
              <span
                key={`${day}-${index}`}
                className="py-1 text-[11px] font-bold text-gray-400"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Grade de dias */}
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {days.map((iso, index) => {
              if (!iso) {
                return <span key={`empty-${index}`} className="size-8" />
              }

              const dayNumber = Number(iso.slice(8, 10))
              const isSelected = iso === value
              const isToday = iso === todayIso

              return (
                <button
                  key={iso}
                  type="button"
                  aria-label={formatDisplayDate(iso)}
                  aria-pressed={isSelected}
                  onClick={() => selectDate(iso)}
                  className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs transition-colors ${
                    isSelected
                      ? 'bg-brand font-bold text-white shadow-xs'
                      : isToday
                        ? 'font-bold text-brand ring-1 ring-brand/40 hover:bg-brand-light'
                        : 'font-semibold text-gray-700 hover:bg-brand-light hover:text-brand'
                  }`}
                >
                  {dayNumber}
                </button>
              )
            })}
          </div>

          {/* Ações rápidas */}
          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5">
            <button
              type="button"
              onClick={() => selectDate('')}
              className="text-xs font-semibold text-gray-500 transition-colors hover:text-brand"
            >
              Limpar
            </button>
            <button
              type="button"
              onClick={() => selectDate(todayIso)}
              className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              Hoje
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
