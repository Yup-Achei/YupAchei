import {
  Beer,
  Calendar,
  ChefHat,
  Coffee,
  Compass,
  Dumbbell,
  Drama,
  Music,
  Palette,
  PartyPopper,
  Sparkles,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export const categoryIcons: Record<string, LucideIcon> = {
  cafeterias: Coffee,
  restaurantes: Utensils,
  bares: Beer,
  cultura: Palette,
  passeios: Compass,
  esportes: Dumbbell,
  musica: Music,
  festas: PartyPopper,
  gastronomia: ChefHat,
  teatro: Drama,
  eventos: Calendar,
}

export const categoryStyles: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  cafeterias: {
    bg: 'bg-amber-100',
    text: 'text-amber-600',
    border: 'border-amber-200',
  },
  restaurantes: {
    bg: 'bg-orange-100',
    text: 'text-orange-600',
    border: 'border-orange-200',
  },
  bares: {
    bg: 'bg-purple-100',
    text: 'text-purple-600',
    border: 'border-purple-200',
  },
  cultura: {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
    border: 'border-blue-200',
  },
  passeios: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
  },
  esportes: {
    bg: 'bg-rose-100',
    text: 'text-rose-600',
    border: 'border-rose-200',
  },
  musica: {
    bg: 'bg-pink-100',
    text: 'text-pink-600',
    border: 'border-pink-200',
  },
  festas: {
    bg: 'bg-fuchsia-100',
    text: 'text-fuchsia-600',
    border: 'border-fuchsia-200',
  },
  gastronomia: {
    bg: 'bg-orange-100',
    text: 'text-orange-600',
    border: 'border-orange-200',
  },
  teatro: {
    bg: 'bg-indigo-100',
    text: 'text-indigo-600',
    border: 'border-indigo-200',
  },
}

export function getCategoryIcon(id: string): LucideIcon {
  return categoryIcons[id] ?? Sparkles
}

export function getCategoryStyle(id: string) {
  return (
    categoryStyles[id] ?? {
      bg: 'bg-purple-100',
      text: 'text-purple-600',
      border: 'border-purple-200',
    }
  )
}
