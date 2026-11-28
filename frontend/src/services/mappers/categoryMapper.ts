import type { Category, ContentType } from '@/features/categories/categories'
import type { CategoryDto } from '@/types/api'

export function mapCategoryDtoToCategory(dto: CategoryDto): Category {
  return {
    id: dto.id,
    nome: dto.name,
    tipos: dto.types.filter((t): t is ContentType => t === 'local' || t === 'evento'),
    icone: dto.icon,
    cor: dto.color,
    ordem: dto.order,
  }
}
