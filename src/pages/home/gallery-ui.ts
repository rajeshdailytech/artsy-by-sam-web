import { ApiError } from '../../lib/api/api-error.ts'

export function getGalleryErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Something went wrong while loading the gallery. Please try again.'
  }

  switch (error.code) {
    case 'NETWORK':
      return 'We could not connect to the gallery. Please check your connection and try again.'
    case 'HTTP':
      return error.status && error.status >= 500
        ? 'The gallery is temporarily unavailable. Please try again in a moment.'
        : 'The gallery request could not be completed. Please try again.'
    case 'TIMEOUT':
      return 'The gallery is taking too long to respond. Please try again.'
    case 'INVALID_RESPONSE':
      return 'The gallery returned unexpected data. Please try again later.'
    case 'CONFIGURATION':
      return 'The gallery is temporarily unavailable. Please try again later.'
    case 'ABORTED':
      return 'The gallery request was cancelled.'
  }
}
