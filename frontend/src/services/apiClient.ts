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

/** Resolve caminhos relativos de mídia (ex.: `/uploads/...`) contra a origem da API. */
export function resolveApiAssetUrl(url: string): string {
  const trimmed = url.trim()
  if (!trimmed || !trimmed.startsWith('/')) {
    return trimmed
  }
  try {
    const origin = new URL(getApiBaseUrl()).origin
    return `${origin}${trimmed}`
  } catch {
    return trimmed
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>
}

interface MutationOptions extends Omit<RequestOptions, 'body'> {
  body?: unknown
}

async function parseError(response: Response): Promise<ApiClientError> {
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
  return new ApiClientError(message, response.status, problem)
}

function buildUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  const baseUrl = getApiBaseUrl()
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = new URL(`${baseUrl}${cleanEndpoint}`)

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url.toString()
}

async function requestJson<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH',
  endpoint: string,
  options?: MutationOptions,
): Promise<T> {
  const hasBody = options?.body !== undefined
  const response = await fetch(buildUrl(endpoint, options?.params), {
    method,
    headers: {
      Accept: 'application/json',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...options?.headers,
    },
    body: hasBody ? JSON.stringify(options.body) : undefined,
    signal: options?.signal,
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export async function apiGet<T>(endpoint: string, options?: RequestOptions): Promise<T> {
  return requestJson<T>('GET', endpoint, options)
}

export async function apiPost<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
  return requestJson<T>('POST', endpoint, { ...options, body })
}

export async function apiPut<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
  return requestJson<T>('PUT', endpoint, { ...options, body })
}

export async function apiPatch<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
  return requestJson<T>('PATCH', endpoint, { ...options, body })
}

export async function apiPostFormData<T>(
  endpoint: string,
  formData: FormData,
  options?: Omit<RequestOptions, 'body'>,
): Promise<T> {
  const response = await fetch(buildUrl(endpoint, options?.params), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...options?.headers,
    },
    body: formData,
    signal: options?.signal,
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  return (await response.json()) as T
}
