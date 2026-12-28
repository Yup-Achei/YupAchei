import type { Place } from '@/features/places/places'

/** Quantos locais cada seção mostra na Home. A lista aberta pelo "Ver mais" vem completa. */
export const HOME_SECTION_LIMIT = 4

/** Ordena por nota média e, no empate, por número de avaliações. */
function byRatingDesc(a: Place, b: Place) {
  return b.avaliacao.media - a.avaliacao.media || b.avaliacao.total - a.avaliacao.total
}

/**
 * Indicações editoriais: locais patrocinados; sem patrocinados no catálogo,
 * usa os mais bem avaliados como curadoria.
 */
export function selectIndicated(places: readonly Place[]): readonly Place[] {
  const sponsored = places.filter((place) => place.patrocinado)
  const pool = sponsored.length > 0 ? sponsored : selectRated(places)
  return [...pool].sort(byRatingDesc)
}

/** Locais com ao menos uma avaliação, do mais bem avaliado ao menos. */
export function selectRated(places: readonly Place[]): readonly Place[] {
  return places.filter((place) => place.avaliacao.total > 0).sort(byRatingDesc)
}

/** "Melhores avaliados": não repete os cards que a Home já mostra em Indicações. */
export function selectTopRated(places: readonly Place[]): readonly Place[] {
  const shown = new Set(selectIndicated(places).slice(0, HOME_SECTION_LIMIT).map(({ id }) => id))
  return selectRated(places).filter((place) => !shown.has(place.id))
}

/** Vida noturna não é uma categoria: são os bares e qualquer local com música ao vivo. */
export function selectNightlife(places: readonly Place[]): readonly Place[] {
  return places.filter(
    (place) => place.categoriaId === 'bares' || place.tags.includes('musica-ao-vivo'),
  )
}

/** Passeios e esportes com a tag "ar-livre", do mais bem avaliado ao menos. */
export function selectOutdoor(places: readonly Place[]): readonly Place[] {
  return places
    .filter(
      (place) =>
        ['passeios', 'esportes'].includes(place.categoriaId) && place.tags.includes('ar-livre'),
    )
    .sort(byRatingDesc)
}
