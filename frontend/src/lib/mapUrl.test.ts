import { describe, expect, it } from 'vitest'

import { buildMapUrl } from '@/lib/mapUrl'

describe('buildMapUrl', () => {
  it('monta a busca do Google Maps na coordenada', () => {
    expect(buildMapUrl({ lat: -8.76, lng: -63.9 })).toBe(
      'https://www.google.com/maps/search/?api=1&query=-8.76,-63.9',
    )
  })

  it('devolve null sem coordenadas', () => {
    expect(buildMapUrl(null)).toBeNull()
  })
})
