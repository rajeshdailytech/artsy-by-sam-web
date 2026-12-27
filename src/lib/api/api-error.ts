export type ApiErrorCode =
  | 'CONFIGURATION'
  | 'NETWORK'
  | 'HTTP'
  | 'TIMEOUT'
  | 'ABORTED'
  | 'INVALID_RESPONSE'

export class ApiError extends Error {
  public readonly code: ApiErrorCode
  public readonly status?: number

  constructor(message: string, code: ApiErrorCode, status?: number, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}
