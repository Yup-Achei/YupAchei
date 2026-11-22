import categoriasJson from '@/mocks/categorias.json'

import { oneOf } from '@/lib/oneOf'

const contentTypes = ['local', 'evento'] as const

export type ContentType = (typeof contentTypes)[number]

export interface Category {
  id: string
  nome: string
  tipos: ContentType[]
  icone: string
  cor: string
  ordem: number
}

export const categories: readonly Category[] = categoriasJson.map((category) => ({
  ...category,
  tipos: category.tipos.map((tipo) => oneOf(tipo, contentTypes, 'Tipo de categoria')),
}))

export function listCategories(tipo?: ContentType): readonly Category[] {
  const filtered = tipo
    ? categories.filter((category) => category.tipos.includes(tipo))
    : categories

  return [...filtered].sort((a, b) => a.ordem - b.ordem)
}

export function findCategory(id: string): Category | null {
  return categories.find((category) => category.id === id) ?? null
}
