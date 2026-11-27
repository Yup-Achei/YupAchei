import type { Address } from '@/features/places/places'

export function formatAddress(endereco: Address): string {
  const street = endereco.logradouro
    ? `${endereco.logradouro}, ${endereco.numero}`
    : null
  const region = [endereco.bairro, `${endereco.cidade} - ${endereco.uf}`]
    .filter(Boolean)
    .join(', ')

  return street ? `${street} · ${region}` : region
}
