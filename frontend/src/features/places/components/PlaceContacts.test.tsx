import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PlaceContacts } from '@/features/places/components/PlaceContacts'
import type { Contact } from '@/features/places/places'

const empty: Contact = {
  instagram: null,
  whatsapp: null,
  telefone: null,
  email: null,
  site: null,
}

describe('PlaceContacts', () => {
  it('monta os links de Instagram e WhatsApp', () => {
    // O mock ainda não tem nenhum dos dois, por isso os dados são do teste.
    render(
      <PlaceContacts
        contact={{ ...empty, instagram: '@yupachei', whatsapp: '69999990000' }}
      />,
    )

    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://instagram.com/yupachei',
    )
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/5569999990000',
    )
  })

  it('não mostra a seção quando não há contato', () => {
    const { container } = render(<PlaceContacts contact={empty} />)

    expect(container).toBeEmptyDOMElement()
  })
})
