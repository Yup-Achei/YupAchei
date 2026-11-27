import {
  Accessibility,
  Baby,
  Ban,
  Car,
  Dog,
  Fish,
  Landmark,
  Laptop,
  Leaf,
  Mic,
  Snowflake,
  Sparkles,
  Sunset,
  Tag,
  Trees,
  Waves,
  Wifi,
  type LucideIcon,
} from 'lucide-react'

/** Chave: campo `icone` de `mocks/tags.json` (nome do ícone no lucide). */
export const tagIcons: Record<string, LucideIcon> = {
  tag: Tag,
  baby: Baby,
  dog: Dog,
  ban: Ban,
  accessibility: Accessibility,
  car: Car,
  wifi: Wifi,
  mic: Mic,
  trees: Trees,
  sunset: Sunset,
  waves: Waves,
  fish: Fish,
  leaf: Leaf,
  laptop: Laptop,
  landmark: Landmark,
  snowflake: Snowflake,
}

export function getTagIcon(icone: string): LucideIcon {
  return tagIcons[icone] ?? Sparkles
}
