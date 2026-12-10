import { useId } from 'react'

interface BrandLogoProps {
  className?: string
}

/** Ícone oficial do pin YupAchei em degradê roxo, compartilhado entre app público e admin. */
export function BrandLogo({ className = 'size-9 shrink-0' }: BrandLogoProps) {
  const gradId = useId()

  return (
    <svg viewBox="0 0 60 60" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9d4edd" />
          <stop offset="100%" stopColor="#7209b7" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="48" height="48" rx="14" fill={`url(#${gradId})`} />
      <path
        d="M30 16C24.477 16 20 20.477 20 26C20 33 30 44 30 44C30 44 40 33 40 26C40 20.477 35.523 16 30 16ZM30 30C27.79 30 26 28.21 26 26C26 23.79 27.79 22 30 22C32.21 22 34 23.79 34 26C34 28.21 32.21 30 30 30Z"
        fill="white"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  )
}
