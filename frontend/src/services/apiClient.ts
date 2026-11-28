import type { ProblemDetails } from '@/types/api'

export class ApiClientError extends Error {
  readonly status: number
  readonly problemDetails?: ProblemDetails

  constructor(message: string, status: number, problemDetails?: ProblemDetails) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.problemDetails = problemDetails
  }
}

const DEFAULT_BASE_URL = 'http://localhost:5244/api'

export function getApiBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL
  if (typeof url === 'string' && url.trim().length > 0) {
    return url.replace(/\/+$/, '')
  }
  return DEFAULT_BASE_URL
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>
}

export async function apiGet<T>(endpoint: string, options?: RequestOptions): Promise<T> {
  const baseUrl = getApiBaseUrl()
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = new URL(`${baseUrl}${cleanEndpoint}`)

  if (options?.params) {
    for (const [key, value] of Object.entries(options.params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...options?.headers,
    },
    signal: options?.signal,
  })

  if (!response.ok) {
    let problem: ProblemDetails | undefined
    let message = `API request failed with status ${response.status}`
    try {
      problem = (await response.json()) as ProblemDetails
      if (problem.detail) {
        message = problem.detail
      } else if (problem.title) {
        message = problem.title
      }
    } catch {
      // Falha ao parsear JSON de erro: mantém mensagem padrão
    }
    throw new ApiClientError(message, response.status, problem)
  }

  return (await response.json()) as T
}
