import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useDetailActions } from '@/hooks/useDetailActions'

function DetailStub() {
  const { goBack, share, shareStatus } = useDetailActions('Título do detalhe', '/inicio')

  return (
    <>
      <button type="button" onClick={goBack}>
        Voltar
      </button>
      <button type="button" onClick={share}>
        Compartilhar
      </button>
      {shareStatus.kind === 'copied' && <p role="status">copiado</p>}
      {shareStatus.kind === 'manual' && <p role="status">manual {shareStatus.url}</p>}
    </>
  )
}

function renderStub(initialEntries: string[]) {
  const router = createMemoryRouter(
    [
      { path: '/detalhe', Component: DetailStub },
      { path: '*', Component: () => null },
    ],
    { initialEntries, initialIndex: initialEntries.length - 1 },
  )
  render(<RouterProvider router={router} />)
  return router
}

describe('useDetailActions', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share')
    Reflect.deleteProperty(navigator, 'clipboard')
    Reflect.deleteProperty(document, 'execCommand')
  })

  function mockExecCommand(result: boolean | Error) {
    const execCommand = vi.fn(() => {
      if (result instanceof Error) {
        throw result
      }
      return result
    })
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true })
    return execCommand
  }

  it('aberto direto pela URL, volta para a rota de fallback', () => {
    const router = renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))

    expect(router.state.location.pathname).toBe('/inicio')
  })

  it('com tela anterior no app, volta para ela', async () => {
    const router = renderStub(['/eventos', '/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))

    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/eventos'))
  })

  it('usa a folha de compartilhamento do sistema quando existe', async () => {
    const share = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    await vi.waitFor(() =>
      expect(share).toHaveBeenCalledWith({ title: 'Título do detalhe', url: window.location.href }),
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('ignora quando o usuário fecha a folha de compartilhamento', async () => {
    const share = vi.fn(() => Promise.reject(new DOMException('cancelado', 'AbortError')))
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    await vi.waitFor(() => expect(share).toHaveBeenCalled())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('sem folha de compartilhamento, copia o link e avisa', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await screen.findByRole('status')).toHaveTextContent('copiado')
    expect(writeText).toHaveBeenCalledWith(window.location.href)
  })

  it('se a folha falhar (não cancelada), copia o link', async () => {
    const share = vi.fn(() => Promise.reject(new DOMException('negado', 'NotAllowedError')))
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await screen.findByRole('status')).toHaveTextContent('copiado')
    expect(writeText).toHaveBeenCalledWith(window.location.href)
  })

  it('sem área de transferência (http pelo IP no celular), copia pelo modo antigo', async () => {
    const execCommand = mockExecCommand(true)
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await screen.findByRole('status')).toHaveTextContent('copiado')
    expect(execCommand).toHaveBeenCalledWith('copy')
    // O campo temporário usado para copiar não fica na página.
    expect(document.querySelector('textarea')).toBeNull()
  })

  it('se a área de transferência recusar, tenta o modo antigo', async () => {
    const writeText = vi.fn(() => Promise.reject(new Error('negado')))
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const execCommand = mockExecCommand(true)
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await screen.findByRole('status')).toHaveTextContent('copiado')
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  it.each([
    ['o modo antigo não copia', false],
    ['o modo antigo dá erro', new Error('sem suporte')],
  ])('mostra o link para copiar à mão quando %s', async (_caso, result) => {
    mockExecCommand(result)
    renderStub(['/detalhe'])

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await screen.findByRole('status')).toHaveTextContent(`manual ${window.location.href}`)
  })
})
