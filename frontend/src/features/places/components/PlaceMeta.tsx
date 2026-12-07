import { Clock, Star } from 'lucide-react'

import { getPlaceOpenStatus } from '@/features/places/openingStatus'
import type { Place } from '@/features/places/places'

/** Linha de resumo: aberto ou fechado, horário do dia, nota e preço. */
export function PlaceMeta({ place }: { place: Place }) {
  const openStatus = getPlaceOpenStatus(place)

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-600 lg:text-sm">
      <span
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
          openStatus.isOpen
            ? 'bg-emerald-50 text-emerald-700'
            : openStatus.isUnknown
              ? 'bg-gray-100 text-gray-600'
              : 'bg-rose-50 text-rose-700'
        }`}
      >
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${openStatus.isOpen ? 'bg-emerald-500' : openStatus.isUnknown ? 'bg-gray-400' : 'bg-rose-500'}`}
        />
        {openStatus.statusLabel}
      </span>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5 text-gray-400" aria-hidden="true" />
        {openStatus.hoursText}
      </span>
      {/* Sem avaliação o mock traz total 0: não mostrar "0,0". */}
      {place.avaliacao.total > 0 && (
        <span className="inline-flex items-center gap-1">
          <Star
            className="size-3.5 fill-amber-400 text-amber-400"
            aria-hidden="true"
          />
          <strong className="text-gray-900">
            {place.avaliacao.media.toLocaleString('pt-BR', {
              minimumFractionDigits: 1,
            })}
          </strong>
          ({place.avaliacao.total.toLocaleString('pt-BR')} avaliações)
        </span>
      )}
      {/* Gratuito já aparece como tag; aqui só os pagos. */}
      {place.faixaPreco > 0 && (
        <span className="font-bold text-gray-700">
          Preço: {'$'.repeat(place.faixaPreco)}
        </span>
      )}
    </div>
  )
}
