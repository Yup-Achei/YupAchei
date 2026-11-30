import { describe, expect, it } from 'vitest'

import { getEventLocationInfo, events } from '@/features/events/events'
import { findNeighborhood, listOfficialNeighborhoods } from '@/features/neighborhoods/neighborhoods'
import { places } from '@/features/places/places'

describe('bairros', () => {
  it('lista os 71 bairros do mapa oficial e os 11 distritos do IBGE', () => {
    const neighborhoods = listOfficialNeighborhoods()

    expect(neighborhoods.filter((neighborhood) => neighborhood.tipo === 'bairro')).toHaveLength(71)
    expect(neighborhoods.filter((neighborhood) => neighborhood.tipo === 'distrito')).toHaveLength(11)
  })

  it('encontra o bairro pelo nome oficial, com a zona de planejamento', () => {
    expect(findNeighborhood('Arigolândia')).toMatchObject({
      id: 'arigolandia',
      nome: 'Arigolândia',
      tipo: 'bairro',
      zonaPlanejamento: 1,
    })
    expect(findNeighborhood('Cidade Jardim')?.zonaPlanejamento).toBeNull()
  })

  it('ignora acentos, maiúsculas e espaços extras', () => {
    expect(findNeighborhood('arigolandia')?.nome).toBe('Arigolândia')
    expect(findNeighborhood('  TRES   MARIAS ')?.nome).toBe('Três Marias')
    expect(findNeighborhood('SAO CRISTOVAO')?.nome).toBe('São Cristóvão')
  })

  it('reconhece grafias alternativas encontradas em fontes externas', () => {
    expect(findNeighborhood('Agenor de Cavarlho')?.nome).toBe('Agenor de Carvalho')
    expect(findNeighborhood('N.s.das Gracas')?.nome).toBe('Nossa Senhora das Graças')
    expect(findNeighborhood('Aeroclub')?.nome).toBe('Aeroclube')
    expect(findNeighborhood('Distrito de Jaci Parana')).toMatchObject({
      nome: 'Jaci Paraná',
      tipo: 'distrito',
    })
    expect(findNeighborhood('Jaci-Paraná')?.id).toBe('jaci-parana')
    expect(findNeighborhood('Nova Mutum Parana')?.nome).toBe('Mutum Paraná')
  })

  it('devolve null para texto vazio ou bairro fora da lista oficial', () => {
    expect(findNeighborhood('')).toBeNull()
    expect(findNeighborhood('   ')).toBeNull()
    expect(findNeighborhood('Vila Candelária')).toBeNull()
  })

  it('cada nome e grafia alternativa leva a um único bairro', () => {
    const neighborhoods = listOfficialNeighborhoods()
    const ids = neighborhoods.map((neighborhood) => neighborhood.id)

    expect(new Set(ids).size).toBe(ids.length)
    neighborhoods.forEach((neighborhood) => {
      [neighborhood.nome, ...neighborhood.variantes].forEach((name) => {
        expect(findNeighborhood(name)?.id, `"${name}" aponta para outro bairro`).toBe(
          neighborhood.id,
        )
      })
    })
  })

  it('todo bairro usado nos mocks está escrito com o nome oficial', () => {
    const usedNames = [
      ...places.map((place) => place.endereco.bairro),
      ...events.map((event) => getEventLocationInfo(event).bairro),
    ].filter((name): name is string => name !== null)

    expect(usedNames.length).toBeGreaterThan(0)
    usedNames.forEach((name) => {
      expect(findNeighborhood(name)?.nome, `bairro "${name}" fora da lista oficial`).toBe(name)
    })
  })
})
