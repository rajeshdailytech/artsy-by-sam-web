import assert from 'node:assert/strict'
import test from 'node:test'
import { ApiError } from '../src/lib/api/api-error.ts'
import { getGalleryErrorMessage } from '../src/pages/home/gallery-ui.ts'

test('shows a connection message for network errors', () => {
  assert.match(
    getGalleryErrorMessage(new ApiError('internal details', 'NETWORK')),
    /check your connection/i,
  )
})

test('uses a temporary-unavailable message for server errors', () => {
  assert.match(
    getGalleryErrorMessage(new ApiError('internal details', 'HTTP', 503)),
    /temporarily unavailable/i,
  )
})

test('does not expose internal API details for invalid responses', () => {
  const message = getGalleryErrorMessage(
    new ApiError('sensitive upstream response', 'INVALID_RESPONSE'),
  )

  assert.match(message, /unexpected data/i)
  assert.doesNotMatch(message, /sensitive upstream response/i)
})

test('provides a safe fallback for unexpected errors', () => {
  assert.match(getGalleryErrorMessage(new Error('private details')), /something went wrong/i)
})
