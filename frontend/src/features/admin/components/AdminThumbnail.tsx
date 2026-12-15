import { useState } from 'react'
import { Calendar, MapPin } from 'lucide-react'

interface AdminThumbnailProps {
  src?: string
  alt: string
  kind: 'place' | 'event'
  size?: 'sm' | 'md'
}

const sizeClassName = {
  sm: 'size-11 rounded-xl',
  md: 'size-16 rounded-xl',
} as const

export function AdminThumbnail({ src, alt, kind, size = 'md' }: AdminThumbnailProps) {
  const [failed, setFailed] = useState(false)
  const boxClassName = sizeClassName[size]
  const Icon = kind === 'place' ? MapPin : Calendar

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-brand-light text-brand ${boxClassName}`}
    >
      <Icon className={size === 'sm' ? 'size-4' : 'size-6'} aria-hidden="true" />
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  )
}
