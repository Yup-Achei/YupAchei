import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchCategories } from './categoriesService'
import * as apiClient from './apiClient'
import type { CategoryDto } from '@/types/api'

const mockCategoryDto: CategoryDto = {
  id: 'passeios',
  name: 'Passeios',
  types: ['local'],
  icon: 'Compass',
  color: '#863bff',
  order: 2,
}

describe('categoriesService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('retorna categorias ordenadas da API com sucesso', async () => {
    vi.spyOn(apiClient, 'apiGet').mockResolvedValueOnce([mockCategoryDto])

    const categories = await fetchCategories('local')

    expect(categories).toHaveLength(1)
    expect(categories[0].nome).toBe('Passeios')
  })

  it('faz fallback para os mocks locais se a API estiver inacessível', async () => {
    vi.spyOn(apiClient, 'apiGet').mockRejectedValueOnce(new Error('API offline'))

    const categories = await fetchCategories('local')

    expect(categories.length).toBeGreaterThan(0)
    expect(categories.some((c) => c.id === 'passeios')).toBe(true)
  })
})
