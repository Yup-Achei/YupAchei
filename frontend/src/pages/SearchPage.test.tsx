import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

function searchField() {
  return screen.getByRole('searchbox', { name: 'Buscar por nome ou bairro' })
}

function resultNames() {
  return screen
    .queryAllByRole('listitem')
    .map((item) => within(item).getByRole('link').getAttribute('aria-label'))
}

describe('SearchPage', () => {
  it('sem filtros, lista todos os locais aprovados', () => {
    renderAt('/busca')

    expect(screen.getByText('17 locais')).toBeInTheDocument()
    expect(resultNames()).toHaveLength(17)
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument()
  })

  it('usa o texto que veio da Home e leva ao detalhe do local', () => {
    renderAt('/busca?q=madeira-mamore')

    expect(searchField()).toHaveValue('madeira-mamore')

    fireEvent.change(searchField(), { target: { value: 'mamoré' } })

    expect(screen.getByRole('link', { name: /Madeira-Mamoré/ })).toHaveAttribute(
      'href',
      '/local/loc-001',
    )
  })

  it('filtra enquanto digita e guarda o texto na URL', () => {
    const router = renderAt('/busca')

    fireEvent.change(searchField(), { target: { value: 'panair' } })

    expect(screen.getByText('1 local')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=panair')
  })

  it('respeita os filtros da URL ao digitar', () => {
    const router = renderAt('/busca?categoria=passeios')

    fireEvent.change(searchField(), { target: { value: 'centro' } })

    expect(router.state.location.search).toBe('?q=centro&categoria=passeios')
    expect(resultNames()).toHaveLength(3)
  })

  it('mostra no mapa um pin para cada resultado', async () => {
    renderAt('/busca?q=centro')

    const map = await screen.findByRole('region', { name: 'Mapa dos resultados' })

    expect(within(map).getAllByRole('button', { name: /Praça|Catedral|Porto do Sol/ })).toHaveLength(4)
  })

  it('tocar no pin destaca o card e o leva para o início da lista', async () => {
    renderAt('/busca?q=centro')

    fireEvent.click(await screen.findByRole('button', { name: 'Porto do Sol' }))

    expect(resultNames()[0]).toBe('Porto do Sol')
    expect(screen.getByRole('link', { name: 'Porto do Sol' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('sem resultado, oferece limpar os filtros', () => {
    const router = renderAt('/busca?q=nao-existe&categoria=bares')

    expect(screen.getByRole('heading', { name: 'Nenhum local encontrado' })).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Limpar filtros' })[0])

    expect(router.state.location.search).toBe('')
    expect(resultNames()).toHaveLength(17)
  })

  it('filtra por categoria, bairro, preço e estacionamento pelo painel', () => {
    const router = renderAt('/busca')

    fireEvent.click(screen.getByRole('checkbox', { name: 'Passeios' }))
    fireEvent.change(screen.getByRole('combobox', { name: 'Bairro' }), {
      target: { value: 'Centro' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Gratuito' }))

    expect(router.state.location.search).toBe('?categoria=passeios&bairro=Centro&preco=0')
    expect(screen.getByText('3 locais')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Gratuito' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Com estacionamento' }))

    expect(router.state.location.search).toBe(
      '?categoria=passeios&bairro=Centro&estacionamento=1',
    )
  })

  it('marca o período e os abertos agora', () => {
    const router = renderAt('/busca')

    fireEvent.click(screen.getByRole('button', { name: 'Noite' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Apenas abertos agora' }))

    expect(router.state.location.search).toBe('?periodo=noite&abertos=1')
    expect(screen.getByRole('button', { name: 'Noite' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('o ícone de filtros da Home abre a busca com o painel à mostra', () => {
    renderAt('/')

    fireEvent.click(screen.getByRole('link', { name: 'Filtros' }))

    expect(screen.getByRole('button', { name: /^Filtros/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('chega da Home com o destaque marcado e permite desmarcar', () => {
    const router = renderAt('/busca?indicacao=1')
    const checkbox = screen.getByRole('checkbox', { name: 'Indicações do Yup Achei' })

    expect(checkbox).toBeChecked()
    expect(resultNames().length).toBeLessThan(17)

    fireEvent.click(checkbox)

    expect(router.state.location.search).toBe('')
    expect(screen.getByText('17 locais')).toBeInTheDocument()
  })

  it('mantém o destaque ao filtrar por texto', () => {
    const router = renderAt('/busca?avaliados=1')

    fireEvent.change(searchField(), { target: { value: 'centro' } })

    expect(router.state.location.search).toBe('?avaliados=1&q=centro')
  })
})
