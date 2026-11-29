import { describe, expect, it } from 'vitest'

import { buttonClassName } from '@/components/ui/styles'

describe('buttonClassName', () => {
  it('usa primário médio por padrão', () => {
    const className = buttonClassName()

    expect(className).toContain('bg-brand')
    expect(className).toContain('h-10')
  })

  it('combina variante e tamanho', () => {
    expect(buttonClassName({ variant: 'soft', size: 'sm' })).toContain('bg-brand-light')
    expect(buttonClassName({ variant: 'soft', size: 'sm' })).toContain('h-8')
    expect(buttonClassName({ variant: 'outline', size: 'lg' })).toContain('border-gray-200')
    expect(buttonClassName({ variant: 'outline', size: 'lg' })).toContain('h-11')
  })

  it('só ícone troca altura e padding por tamanho quadrado', () => {
    const className = buttonClassName({ variant: 'outline', size: 'md', iconOnly: true })

    expect(className).toContain('size-9')
    expect(className).not.toContain('px-')
  })
})
