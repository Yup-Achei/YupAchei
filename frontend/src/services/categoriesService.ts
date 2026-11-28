import { listCategories, type Category, type ContentType } from '@/features/categories/categories'
import { apiGet } from '@/services/apiClient'
import { mapCategoryDtoToCategory } from '@/services/mappers/categoryMapper'
import type { CategoryDto } from '@/types/api'

export async function fetchCategories(
  tipo?: ContentType,
  signal?: AbortSignal,
): Promise<readonly Category[]> {
  try {
    const dtos = await apiGet<CategoryDto[]>('categories', {
      params: { type: tipo },
      signal,
    })
    return dtos
      .map(mapCategoryDtoToCategory)
      .sort((a, b) => a.ordem - b.ordem)
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return []
    }
    // Fallback resiliente para mocks caso a API não esteja disponível
    return listCategories(tipo)
  }
}
