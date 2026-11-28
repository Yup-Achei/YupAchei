import { beforeEach, describe, expect, it, vi } from 'vitest'

import { apiGet, getApiBaseUrl } from './apiClient'

describe('apiClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('usa http://localhost:5244/api como baseUrl padrão', () => {
    expect(getApiBaseUrl()).toContain('/api')
  })

  it('faz requisição GET com parâmetros de query e retorna JSON', async () => {
    const fakeData = [{ id: 1, name: 'Item' }]
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => fakeData,
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await apiGet('items', { params: { search: 'teste', page: 1, empty: undefined } })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const calledUrl = fetchMock.mock.calls[0][0] as string
    expect(calledUrl).toContain('search=teste')
    expect(calledUrl).toContain('page=1')
    expect(calledUrl).not.toContain('empty')
    expect(result).toEqual(fakeData)
  })

  it('lança ApiClientError quando a resposta não é ok', async () => {
    const problem = { title: 'Not Found', status: 404, detail: 'Recurso não encontrado' }
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => problem,
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiGet('unknown')).rejects.toThrow('Recurso não encontrado')
  })
})
