/** Classes dos chips de filtro (pílulas h-8): marca quando ativo, cinza quando inativo. */
export function chipClassName(active: boolean): string {
  return active
    ? 'inline-flex h-8 shrink-0 items-center rounded-full bg-brand px-3.5 text-xs font-bold text-white shadow-xs transition-colors'
    : 'inline-flex h-8 shrink-0 items-center rounded-full bg-gray-100/90 px-3.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-200/70 hover:text-gray-900'
}
