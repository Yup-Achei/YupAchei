import { describe, expect, it } from 'vitest'

import { findCategory, listCategories } from '@/features/categories/categories'

describe('categorias', () => {
  it('lista todas as categorias na ordem do mock', () => {
    expect(listCategories().map((category) => category.id)).toEqual([
      'cafeterias',
      'restaurantes',
      'bares',
      'cultura',
      'passeios',
      'esportes',
      'musica',
      'festas',
      'gastronomia',
      'teatro',
    ])
  })

  it('encontra categoria de local ou de evento pelo id', () => {
    expect(findCategory('passeios')?.nome).toBe('Passeios')
    expect(findCategory('musica')?.nome).toBe('Música')
    expect(findCategory('inexistente')).toBeNull()
  })

  it('lista as categorias de local na ordem do mock', () => {
    expect(listCategories('local').map((category) => category.id)).toEqual([
      'cafeterias',
      'restaurantes',
      'bares',
      'cultura',
      'passeios',
      'esportes',
    ])
  })

  it('lista as categorias de evento na ordem do mock', () => {
    expect(listCategories('evento').map((category) => category.id)).toEqual([
      'cultura',
      'esportes',
      'musica',
      'festas',
      'gastronomia',
      'teatro',
    ])
  })
})
