import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'

function renderPlace(id: string) {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [`/local/${id}`],
  })

  render(<RouterProvider router={memoryRouter} />)
}

describe('PlaceDetailPage', () => {
  it('mostra os dados do local', () => {
    renderPlace('loc-001')

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Complexo da Estrada de Ferro Madeira-Mamoré',
      }),
    ).toBeInTheDocument()
    expect(document.title).toBe(
      'Complexo da Estrada de Ferro Madeira-Mamoré | YupAchei',
    )
    expect(screen.getByText('Passeios')).toBeInTheDocument()
    expect(
      screen.getByText('Av. Farquar, 5 · Panair, Porto Velho - RO'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Principal ponto turístico da cidade/),
    ).toBeInTheDocument()

    const tags = within(screen.getByRole('list', { name: 'Comodidades' }))
    expect(tags.getByText('Vista pro rio')).toBeInTheDocument()
    expect(tags.getByText('Estacionamento')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Ver no mapa' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=-8.7665,-63.909',
    )
  })

  it('mostra a nota média quando há avaliações', () => {
    renderPlace('loc-001')

    expect(screen.getByText('4,7')).toBeInTheDocument()
    expect(screen.getByText(/312 avaliações/)).toBeInTheDocument()
    expect(screen.queryByText(/Preço:/)).not.toBeInTheDocument()
  })

  it('mostra a faixa de preço e esconde a nota sem avaliações', () => {
    renderPlace('loc-016')

    expect(screen.getByText('Preço: $$')).toBeInTheDocument()
    expect(screen.queryByText(/avaliações/)).not.toBeInTheDocument()
  })

  it('mostra o contato e quem indicou o local', () => {
    renderPlace('loc-001')

    expect(
      screen.getByRole('link', { name: 'museuefmm@portovelho.ro.gov.br' }),
    ).toHaveAttribute('href', 'mailto:museuefmm@portovelho.ro.gov.br')
    expect(screen.getByText('Equipe Yup Achei')).toBeInTheDocument()
  })

  it('não mostra a seção de contato quando o local não tem', () => {
    renderPlace('loc-016')

    expect(
      screen.queryByRole('heading', { name: 'Contato' }),
    ).not.toBeInTheDocument()
  })

  it('mostra o horário de hoje e deixa a semana recolhida', () => {
    // 21/10/2026 é uma quarta-feira.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-10-21T15:00:00-04:00'))
    renderPlace('loc-001')

    expect(screen.getByText('Hoje (Quarta)')).toBeInTheDocument()

    const summary = screen.getByText('Ver a semana')
    const details = summary.closest('details')
    expect(details).not.toHaveAttribute('open')

    fireEvent.click(summary)

    expect(details).toHaveAttribute('open')
    vi.useRealTimers()
  })

  it('abre a foto clicada no visualizador e fecha', () => {
    renderPlace('loc-001')

    fireEvent.click(
      screen.getByRole('button', { name: 'Ampliar foto 2 da galeria' }),
    )

    const viewer = screen.getByRole('dialog', { name: /^Fotos de/ })
    expect(within(viewer).getByText('3 de 4')).toBeInTheDocument()

    fireEvent.click(within(viewer).getByRole('button', { name: 'Fechar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('mostra o mapa com o local marcado', async () => {
    renderPlace('loc-001')

    const map = await screen.findByRole(
      'region',
      { name: 'Mapa de Complexo da Estrada de Ferro Madeira-Mamoré' },
      { timeout: 4000 },
    )

    expect(map.querySelector('.leaflet-marker-icon')).not.toBeNull()
  })

  it('mostra a galeria de fotos do local', () => {
    renderPlace('loc-001')

    expect(
      screen.getAllByRole('img', {
        name: /^Foto \d de Complexo da Estrada de Ferro Madeira-Mamoré$/,
      }),
    ).toHaveLength(3)
  })

  it('omite a galeria quando o local não tem fotos extras', () => {
    renderPlace('loc-002')

    expect(
      screen.queryByRole('heading', { name: 'Fotos' }),
    ).not.toBeInTheDocument()
  })

  it('lista os horários de segunda a domingo', () => {
    renderPlace('loc-001')

    const table = screen.getByRole('table', {
      name: 'Horários de funcionamento',
    })
    const rows = within(table)
      .getAllByRole('row')
      .map((row) => row.textContent)

    expect(rows).toEqual([
      'SegundaFechado',
      'Terça10:00 – 22:00',
      'Quarta10:00 – 22:00',
      'Quinta10:00 – 22:00',
      'Sexta10:00 – 22:00',
      'Sábado10:00 – 22:00',
      'Domingo10:00 – 22:00',
    ])
    expect(
      screen.getByText(
        'Museu: quarta a domingo, 10h às 18h, gratuito com agendamento.',
      ),
    ).toBeInTheDocument()
  })

  it('indica quando o local abre 24 horas', () => {
    renderPlace('loc-002')

    const table = screen.getByRole('table', {
      name: 'Horários de funcionamento',
    })

    expect(within(table).getAllByText('Aberto 24h')).toHaveLength(7)
  })

  it('avisa quando o local não informa horários', () => {
    renderPlace('loc-012')

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByText('Horários não informados.')).toBeInTheDocument()
  })

  it.each([
    ['2026-11-17T15:00:00-04:00', 'Aberto agora'],
    ['2026-11-16T15:00:00-04:00', 'Fechado'],
  ])('em %s mostra o status %s', (now, status) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(now))

    try {
      renderPlace('loc-001')

      // Ignora a tabela e a linha "Hoje", que também podem dizer "Fechado".
      const badges = screen
        .getAllByText(status)
        .filter((element) => !element.closest('table, p'))

      expect(badges).toHaveLength(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it.each([
    ['inexistente', 'loc-999'],
    ['em revisão', 'loc-009'],
  ])('mostra estado vazio para local %s', async (_, id) => {
    renderPlace(id)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Local não encontrado' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Local não encontrado | YupAchei')
    expect(
      screen.getByRole('link', { name: 'Voltar para o início' }),
    ).toHaveAttribute('href', '/')
  })

  it('exibe dados atualizados retornados pela API para o local', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: '11111111-1111-1111-1111-111111111001',
          slug: 'complexo-efmm',
          name: 'Complexo EFMM Atualizado via Admin',
          categoryId: 'passeios',
          kind: 'publico',
          description: 'Nova descrição salva no backend.',
          address: {
            street: 'Av. Farquar',
            number: '5',
            neighborhood: 'Panair',
            city: 'Porto Velho',
            state: 'RO',
            zipCode: '76801-429',
          },
          coordinates: { lat: -8.757, lng: -63.911 },
          priceRange: { isFree: true, minAmount: 0, maxAmount: 0, currency: 'BRL' },
          isOpen24Hours: false,
          isOpenNow: true,
          openingHours: [],
          notes: null,
          tags: ['vista-rio'],
          contact: { instagram: null, whatsApp: null, phone: null, email: null, website: null },
          images: { main: '/uploads/efmm.webp', gallery: [] },
          rating: { average: 4.9, total: 10 },
          partnerReviews: [],
          recommendedBy: 'Equipe Yup Achei',
          isSponsored: false,
          status: 'aprovado',
          verification: { address: true, schedule: true, coordinates: true, sources: [], notes: null },
          updatedAt: '2026-12-19T12:00:00-04:00',
        }),
      }),
    )

    renderPlace('11111111-1111-1111-1111-111111111001')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Complexo EFMM Atualizado via Admin',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Nova descrição salva no backend.')).toBeInTheDocument()
  })

  it('favorita pelo botão inferior e pelo coração da foto', () => {
    renderPlace('loc-001')

    const heart = screen.getByRole('button', { name: 'Favoritar' })
    expect(heart).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(
      screen.getByRole('button', { name: 'Adicionar aos favoritos' }),
    )

    expect(heart).toHaveAttribute('aria-pressed', 'true')
    const bottomButton = screen.getByRole('button', { name: 'Remover dos favoritos' })
    // O coração "pula" só ao salvar e a classe sai no fim da animação.
    expect(bottomButton.querySelector('svg')).toHaveClass('animate-pop')
    fireEvent.animationEnd(bottomButton)
    expect(bottomButton.querySelector('svg')).not.toHaveClass('animate-pop')

    fireEvent.click(heart)

    expect(heart).toHaveAttribute('aria-pressed', 'false')
    expect(heart.querySelector('svg')).not.toHaveClass('animate-pop')
    expect(
      screen.getByRole('button', { name: 'Adicionar aos favoritos' }),
    ).toBeInTheDocument()
  })

  describe('compartilhar', () => {
    afterEach(() => {
      Reflect.deleteProperty(navigator, 'share')
      Reflect.deleteProperty(navigator, 'clipboard')
    })

    it('usa o compartilhamento nativo quando disponível', () => {
      const share = vi.fn(() => Promise.resolve())
      Object.defineProperty(navigator, 'share', {
        value: share,
        configurable: true,
      })

      renderPlace('loc-001')
      fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

      expect(share).toHaveBeenCalledWith({
        title: 'Complexo da Estrada de Ferro Madeira-Mamoré',
        url: window.location.href,
      })
    })

    it('copia o link quando não há compartilhamento nativo', async () => {
      const writeText = vi.fn(() => Promise.resolve())
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      })

      renderPlace('loc-001')
      fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

      expect(writeText).toHaveBeenCalledWith(window.location.href)
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Link copiado',
      )
    })

    it('sem como copiar (http pelo IP no celular), mostra o link para copiar à mão', async () => {
      Object.defineProperty(document, 'execCommand', { value: () => false, configurable: true })

      renderPlace('loc-001')
      fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

      expect(await screen.findByRole('status')).toHaveTextContent(
        `Copie o link: ${window.location.href}`,
      )
      Reflect.deleteProperty(document, 'execCommand')
    })
  })
})
