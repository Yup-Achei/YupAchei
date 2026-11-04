export interface City {
  id: string
  nome: string
  uf: string
}

/** Cidades atendidas. Novas cidades e estados entram aqui. */
export const cities: readonly City[] = [
  { id: 'porto-velho-ro', nome: 'Porto Velho', uf: 'RO' },
]

export const defaultCity: City = cities[0]

export function formatCity(city: City): string {
  return `${city.nome}, ${city.uf}`
}
