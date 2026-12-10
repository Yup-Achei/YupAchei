import { panelClassName } from '@/components/ui/styles'
import { adminButtonClassName } from '@/features/admin/adminStyles'
import { AdminPriceRangeFields } from '@/features/admin/components/AdminFormParts'
import type { OpeningHoursDto, PriceRangeDto } from '@/types/api'

const WEEKDAYS: { id: string; label: string }[] = [
  { id: 'seg', label: 'Segunda' },
  { id: 'ter', label: 'Terça' },
  { id: 'qua', label: 'Quarta' },
  { id: 'qui', label: 'Quinta' },
  { id: 'sex', label: 'Sexta' },
  { id: 'sab', label: 'Sábado' },
  { id: 'dom', label: 'Domingo' },
]

interface PlaceHoursSectionProps {
  isOpen24Hours: boolean
  openingHours: OpeningHoursDto[]
  priceRange: PriceRangeDto
  onToggle24Hours: (next: boolean) => void
  onOpeningHoursChange: (next: OpeningHoursDto[]) => void
  onPriceRangeChange: (next: PriceRangeDto) => void
}

export function PlaceHoursSection({
  isOpen24Hours,
  openingHours,
  priceRange,
  onToggle24Hours,
  onOpeningHoursChange,
  onPriceRangeChange,
}: PlaceHoursSectionProps) {
  function toggleDay(day: string, enabled: boolean) {
    if (!enabled) {
      onOpeningHoursChange(openingHours.filter((h) => h.day !== day))
      return
    }
    onOpeningHoursChange([...openingHours, { day, open: '08:00', close: '18:00' }])
  }

  function updateDay(day: string, field: 'open' | 'close', value: string) {
    onOpeningHoursChange(
      openingHours.map((h) => (h.day === day ? { ...h, [field]: value } : h)),
    )
  }

  function applyWeekdaysShortcut() {
    const reference = openingHours[0] ?? { open: '08:00', close: '18:00' }
    const weekend = openingHours.filter((h) => h.day === 'sab' || h.day === 'dom')
    const weekdays = ['seg', 'ter', 'qua', 'qui', 'sex'].map((day) => ({
      day,
      open: reference.open,
      close: reference.close,
    }))
    onOpeningHoursChange([...weekdays, ...weekend])
  }

  return (
    <section className={`${panelClassName} flex flex-col gap-4 p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={isOpen24Hours}
            onChange={(e) => onToggle24Hours(e.target.checked)}
            className="size-4 accent-brand"
          />
          Aberto 24 horas
        </label>

        {!isOpen24Hours && (
          <button
            type="button"
            onClick={applyWeekdaysShortcut}
            className={adminButtonClassName({ variant: 'soft', size: 'sm' })}
          >
            Aplicar Seg–Sex
          </button>
        )}
      </div>

      {!isOpen24Hours && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {WEEKDAYS.map((day) => {
            const entry = openingHours.find((h) => h.day === day.id)
            return (
              <div
                key={day.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
              >
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-800">
                  <input
                    type="checkbox"
                    checked={Boolean(entry)}
                    onChange={(e) => toggleDay(day.id, e.target.checked)}
                    className="size-4 accent-brand"
                  />
                  {day.label}
                </label>

                {entry && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <input
                      type="time"
                      value={entry.open}
                      aria-label={`${day.label} abertura`}
                      onChange={(e) => updateDay(day.id, 'open', e.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-2 py-1"
                    />
                    <span>às</span>
                    <input
                      type="time"
                      value={entry.close}
                      aria-label={`${day.label} fechamento`}
                      onChange={(e) => updateDay(day.id, 'close', e.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-2 py-1"
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="border-t border-gray-100 pt-4">
        <AdminPriceRangeFields
          value={priceRange}
          freeLabel="Entrada / consumo gratuito"
          onChange={onPriceRangeChange}
        />
      </div>
    </section>
  )
}
