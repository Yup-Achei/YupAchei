import { Check, ChevronDown, MapPin } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import {
  cities,
  defaultCity,
  formatCity,
  type City,
} from '@/features/cities/cities'

export function CitySelect() {
  const [selected, setSelected] = useState<City>(defaultCity)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const listId = useId()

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

  function choose(city: City) {
    setSelected(city)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative min-w-0">
      {/* Gatilho com altura sincronizada com o botão de busca (h-8) */}
      <button
        type="button"
        // O nome acessível precisa conter o texto visível (WCAG 2.5.3).
        aria-label={`Selecionar cidade: ${formatCity(selected)}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-8 max-w-full items-center gap-1.5 rounded-full border bg-gray-50 pr-2 pl-2.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-100/70 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none ${
          open ? 'border-brand' : 'border-gray-200/80'
        }`}
      >
        <MapPin className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
        <span className="max-w-[130px] min-w-0 truncate sm:max-w-[200px]">
          {formatCity(selected)}
        </span>
        <ChevronDown
          className={`size-3 shrink-0 text-gray-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl">
          <p className="px-3 pt-2 pb-1.5 text-[11px] font-bold tracking-wider text-gray-400 uppercase">
            Escolha sua cidade
          </p>
          <ul id={listId} role="listbox" aria-label="Cidades" className="flex flex-col">
            {cities.map((city) => {
              const isSelected = city.id === selected.id

              return (
                <li key={city.id} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => choose(city)}
                    className={`flex w-full items-center gap-1 rounded-xl px-3 py-2.5 text-left text-sm transition-colors focus-visible:bg-gray-50 focus-visible:outline-none ${
                      isSelected
                        ? 'bg-brand-light font-bold text-brand'
                        : 'font-semibold text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <MapPin
                      className={`size-4 shrink-0 ${isSelected ? 'text-brand' : 'text-gray-400'}`}
                      aria-hidden="true"
                    />
                    <span className="flex-1 truncate">{formatCity(city)}</span>
                    {isSelected && (
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
