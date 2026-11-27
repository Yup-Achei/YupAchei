import { getTagIcon } from '@/features/tags/tagIcons'
import type { Tag } from '@/features/tags/tags'

export function PlaceTagList({ tags }: { tags: Tag[] }) {
  if (tags.length === 0) {
    return null
  }

  return (
    <ul
      aria-label="Comodidades"
      // No celular fica numa linha com rolagem lateral; no desktop quebra em linhas.
      className="scroll-brand flex gap-2 overflow-x-auto pt-1 pb-3 lg:flex-wrap lg:overflow-visible lg:pb-0"
    >
      {tags.map((tag) => {
        const Icon = getTagIcon(tag.icone)

        return (
          <li
            key={tag.id}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gray-100 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs"
          >
            <Icon className="size-3.5 text-brand" aria-hidden="true" />
            {tag.nome}
          </li>
        )
      })}
    </ul>
  )
}
