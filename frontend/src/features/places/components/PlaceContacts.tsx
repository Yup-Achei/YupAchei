import {
  AtSign,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  type LucideIcon,
} from 'lucide-react'

import { sectionTitleClassName } from '@/components/ui/styles'
import type { Contact } from '@/features/places/places'

interface ContactLink {
  label: string
  href: string
  icon: LucideIcon
}

/** Só entram os canais preenchidos: campo vazio não vira botão morto. */
function toLinks(contact: Contact): ContactLink[] {
  const { instagram, whatsapp, telefone, email, site } = contact
  const links: ContactLink[] = []

  if (instagram) {
    links.push({
      label: 'Instagram',
      href: `https://instagram.com/${instagram.replace('@', '')}`,
      icon: AtSign,
    })
  }

  if (whatsapp) {
    // O dicionário define só números com DDD; o 55 é o código do Brasil.
    links.push({
      label: 'WhatsApp',
      href: `https://wa.me/55${whatsapp.replace(/\D/g, '')}`,
      icon: MessageCircle,
    })
  }

  if (telefone) {
    links.push({
      label: telefone,
      href: `tel:${telefone.replace(/[^\d+]/g, '')}`,
      icon: Phone,
    })
  }

  if (email) {
    links.push({ label: email, href: `mailto:${email}`, icon: Mail })
  }

  if (site) {
    links.push({ label: 'Site', href: site, icon: Globe })
  }

  return links
}

export function PlaceContacts({ contact }: { contact: Contact }) {
  const links = toLinks(contact)

  if (links.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="contato" className="flex flex-col gap-3">
      <h2 id="contato" className={sectionTitleClassName}>
        Contato
      </h2>
      <ul className="flex flex-col gap-2">
        {links.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              // Só links web abrem em nova aba; tel: e mailto: abrem o app do aparelho.
              {...(href.startsWith('http')
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
              className="flex items-center gap-2 rounded-xl border border-gray-100 px-3 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-brand-light hover:text-brand"
            >
              <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0 break-all">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
