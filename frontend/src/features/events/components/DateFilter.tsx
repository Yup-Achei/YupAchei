import { DatePicker } from '@/features/events/components/DatePicker'
import { chipClassName } from '@/lib/chipClassName'

const dateShortcuts = [
  { value: '', label: 'Todas' },
  { value: 'hoje', label: 'Hoje' },
  { value: 'fim-de-semana', label: 'Fim de semana' },
] as const

interface DateFilterProps {
  /** '' (todas), 'hoje', 'fim-de-semana' ou uma data ISO (AAAA-MM-DD). */
  value: string
  onChange: (nextValue: string) => void
}

/** Atalhos de data (Todas / Hoje / Fim de semana) e calendário para escolher um dia. */
export function DateFilter({ value, onChange }: DateFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {dateShortcuts.map((shortcut) => (
        <button
          key={shortcut.label}
          type="button"
          aria-pressed={value === shortcut.value}
          onClick={() => onChange(shortcut.value)}
          className={chipClassName(value === shortcut.value)}
        >
          {shortcut.label}
        </button>
      ))}

      <DatePicker value={value} onChange={onChange} />
    </div>
  )
}
