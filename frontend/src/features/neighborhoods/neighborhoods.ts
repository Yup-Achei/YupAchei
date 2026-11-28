import bairrosJson from '@/mocks/bairros.json'

import { oneOf } from '@/lib/oneOf'

const neighborhoodKinds = ['bairro', 'distrito'] as const
const planningZones = [1, 2, 3, 4, 5] as const

export type NeighborhoodKind = (typeof neighborhoodKinds)[number]
export type PlanningZone = (typeof planningZones)[number]

/**
 * Bairro (área urbana) ou distrito de Porto Velho, com o nome oficial usado no catálogo.
 *
 * Fontes:
 * - Bairros e zonas: "Mapa dos Bairros de Porto Velho", SEMPOG/Prefeitura de Porto Velho,
 *   outubro de 2020 (Lei Complementar nº 097/1999 e alterações), conferido com o
 *   "Compêndio dos Bairros" da prefeitura (março de 2023).
 * - Zonas 1 a 5: correspondem aos subdistritos do IBGE "Zona 01" a "Zona 05" do distrito-sede
 *   (código 110020505).
 * - Distritos: API de localidades do IBGE (município 1100205).
 */
export interface Neighborhood {
  id: string
  nome: string
  tipo: NeighborhoodKind
  /** Zona de Planejamento da prefeitura (1 a 5); `null` quando o mapa indica "sem zona". */
  zonaPlanejamento: PlanningZone | null
  /** Grafias alternativas encontradas em fontes externas (Receita, planilhas, formulário). */
  variantes: readonly string[]
}

function toPlanningZone(zone: number | null, bairro: string): PlanningZone | null {
  if (zone === null) {
    return null
  }

  const match = planningZones.find((planningZone) => planningZone === zone)

  if (match === undefined) {
    throw new Error(`Zona de planejamento desconhecida para ${bairro}: ${zone}`)
  }

  return match
}

const neighborhoods: readonly Neighborhood[] = bairrosJson.map((bairro) => ({
  ...bairro,
  tipo: oneOf(bairro.tipo, neighborhoodKinds, 'Tipo de bairro'),
  zonaPlanejamento: toPlanningZone(bairro.zonaPlanejamento, bairro.nome),
}))

/** Compara nomes sem acento, maiúsculas, pontuação ou espaços repetidos. */
function normalize(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const byNormalizedName = new Map<string, Neighborhood>(
  neighborhoods.flatMap((neighborhood) =>
    [neighborhood.nome, ...neighborhood.variantes].map(
      (name) => [normalize(name), neighborhood] as const,
    ),
  ),
)

export function listOfficialNeighborhoods(): readonly Neighborhood[] {
  return neighborhoods
}

/** Encontra o bairro pelo nome oficial ou por uma grafia alternativa conhecida. */
export function findNeighborhood(name: string): Neighborhood | null {
  const key = normalize(name)

  return key ? (byNormalizedName.get(key) ?? null) : null
}
