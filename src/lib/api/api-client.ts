import { ApiError } from './api-error.ts'

export type JsonValidator<T> = (value: unknown) => T

export interface ApiClientOptions {
  baseUrl: string
  timeoutMs?: number
  fetcher?: typeof fetch
}

export interface ApiClient {
  getJson<T>(
    path: string,
    validate: JsonValidator<T>,
    signal?: AbortSignal,
  ): Promise<T>
}

const DEFAULT_TIMEOUT_MS = 10_000

export function createApiClient({
  baseUrl,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  fetcher = fetch,
}: ApiClientOptions): ApiClient {
  return {
    async getJson<T>(
      path: string,
      validate: JsonValidator<T>,
      signal?: AbortSignal,
    ): Promise<T> {
      if (!baseUrl.trim()) {
        throw new ApiError(
          'API base URL is not configured. Set VITE_API_BASE_URL.',
          'CONFIGURATION',
        )
      }

      if (!path.startsWith('/') || path.startsWith('//')) {
        throw new ApiError('API paths must be absolute paths on the configured API host.', 'CONFIGURATION')
      }

      let url: URL
      try {
        url = new URL(path, `${baseUrl.replace(/\/+$/, '')}/`)
      } catch (cause) {
        throw new ApiError('VITE_API_BASE_URL must be a valid absolute URL.', 'CONFIGURATION', undefined, {
          cause,
        })
      }

      const timeoutSignal = AbortSignal.timeout(timeoutMs)
      const requestSignal = signal
        ? AbortSignal.any([signal, timeoutSignal])
        : timeoutSignal

      let response: Response
      try {
        response = await fetcher(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: requestSignal,
        })
      } catch (cause) {
        if (timeoutSignal.aborted) {
          throw new ApiError(`API request timed out after ${timeoutMs} ms.`, 'TIMEOUT', undefined, {
            cause,
          })
        }

        if (signal?.aborted) {
          throw new ApiError('API request was cancelled.', 'ABORTED', undefined, { cause })
        }

        throw new ApiError('Unable to reach the Artsy By Sam API. Check your connection and try again.', 'NETWORK', undefined, {
          cause,
        })
      }

      if (!response.ok) {
        throw new ApiError(
          `API request failed with HTTP ${response.status}.`,
          'HTTP',
          response.status,
        )
      }

      let payload: unknown
      try {
        payload = await response.json()
      } catch (cause) {
        throw new ApiError('The API returned an invalid JSON response.', 'INVALID_RESPONSE', response.status, {
          cause,
        })
      }

      try {
        return validate(payload)
      } catch (cause) {
        throw new ApiError(
          'The API response did not match the expected data format.',
          'INVALID_RESPONSE',
          response.status,
          { cause },
        )
      }
    },
  }
}
