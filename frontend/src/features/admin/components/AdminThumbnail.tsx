import { useState } from 'react'
import { Calendar, MapPin } from 'lucide-react'

interface AdminThumbnailProps {
  src?: string
  alt: string
  kind: 'place' | 'event'
}

export function AdminThumbnail({ src, alt, kind }: AdminThumbnailProps) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    const Icon = kind === 'place' ? MapPin : Calendar
    return (
      <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
        <Icon className="size-6" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="size-16 shrink-0 rounded-xl bg-brand-light object-cover"
    />
  )
}
