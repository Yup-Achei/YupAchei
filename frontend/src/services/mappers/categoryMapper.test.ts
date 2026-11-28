import { describe, expect, it } from 'vitest'

import { mapCategoryDtoToCategory } from './categoryMapper'
import type { CategoryDto } from '@/types/api'

describe('categoryMapper', () => {
  it('mapeia CategoryDto para Category com filtros de ContentType válidos', () => {
    const dto: CategoryDto = {
      id: 'restaurantes',
      name: 'Restaurantes',
      types: ['local', 'invalido'],
      icon: 'Utensils',
      color: '#ff5722',
      order: 1,
    }

    const category = mapCategoryDtoToCategory(dto)

    expect(category).toEqual({
      id: 'restaurantes',
      nome: 'Restaurantes',
      tipos: ['local'],
      icone: 'Utensils',
      cor: '#ff5722',
      ordem: 1,
    })
  })
})
