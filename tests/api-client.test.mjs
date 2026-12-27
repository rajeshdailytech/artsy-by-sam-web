import assert from 'node:assert/strict'
import test from 'node:test'
import { createApiClient } from '../src/lib/api/api-client.ts'

const validateObject = (value) => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('Expected an object')
  }
  return value
}

test('GET request returns validated JSON from the configured API origin', async () => {
  let requestedUrl
  const client = createApiClient({
    baseUrl: 'https://api.example.test/',
    fetcher: async (url, options) => {
      requestedUrl = { url: String(url), options }
      return Response.json({ status: 'UP' })
    },
  })

  const result = await client.getJson('/api/health', validateObject)

  assert.deepEqual(result, { status: 'UP' })
  assert.equal(requestedUrl.url, 'https://api.example.test/api/health')
  assert.equal(requestedUrl.options.method, 'GET')
  assert.equal(requestedUrl.options.headers.Accept, 'application/json')
})

test('HTTP failures expose status without leaking the response body', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.example.test',
    fetcher: async () => new Response('private upstream detail', { status: 500 }),
  })

  await assert.rejects(
    client.getJson('/api/folders', validateObject),
    (error) => {
      assert.equal(error.code, 'HTTP')
      assert.equal(error.status, 500)
      assert.match(error.message, /HTTP 500/)
      assert.doesNotMatch(error.message, /private upstream detail/)
      return true
    },
  )
})

test('invalid JSON is reported as an invalid response', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.example.test',
    fetcher: async () => new Response('not-json', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    }),
  })

  await assert.rejects(
    client.getJson('/api/folders', validateObject),
    (error) => error.code === 'INVALID_RESPONSE',
  )
})

test('payload validation failures are reported as invalid responses', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.example.test',
    fetcher: async () => Response.json([]),
  })

  await assert.rejects(
    client.getJson('/api/folders', validateObject),
    (error) => error.code === 'INVALID_RESPONSE',
  )
})

test('network failures are normalized', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.example.test',
    fetcher: async () => {
      throw new TypeError('socket detail')
    },
  })

  await assert.rejects(
    client.getJson('/api/folders', validateObject),
    (error) => error.code === 'NETWORK',
  )
})

test('requests are stopped when the timeout expires', async () => {
  const client = createApiClient({
    baseUrl: 'https://api.example.test',
    timeoutMs: 5,
    fetcher: (_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true })
    }),
  })

  // AbortSignal.timeout() uses an unreferenced timer in Node. Keep the
  // test process alive while the injected fetcher waits for its abort signal.
  const keepAlive = setTimeout(() => {}, 50)
  try {
    await assert.rejects(
      client.getJson('/api/folders', validateObject),
      (error) => error.code === 'TIMEOUT',
    )
  } finally {
    clearTimeout(keepAlive)
  }
})

test('external cancellation is distinguished from a timeout', async () => {
  const controller = new AbortController()
  const client = createApiClient({
    baseUrl: 'https://api.example.test',
    fetcher: (_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true })
    }),
  })

  const request = client.getJson('/api/folders', validateObject, controller.signal)
  controller.abort()

  await assert.rejects(request, (error) => error.code === 'ABORTED')
})

test('empty API base URLs use relative paths for the Vite development proxy', async () => {
  let requestedUrl
  const client = createApiClient({
    baseUrl: '',
    fetcher: async (url) => {
      requestedUrl = String(url)
      return Response.json({ status: 'UP' })
    },
  })

  const result = await client.getJson('/api/folders', validateObject)

  assert.deepEqual(result, { status: 'UP' })
  assert.equal(requestedUrl, '/api/folders')
})

test('whitespace API base URLs use relative paths for the Vite development proxy', async () => {
  let requestedUrl
  const client = createApiClient({
    baseUrl: '  ',
    fetcher: async (url) => {
      requestedUrl = String(url)
      return Response.json({ status: 'UP' })
    },
  })

  await client.getJson('/api/folders', validateObject)

  assert.equal(requestedUrl, '/api/folders')
})

test('unsafe paths are rejected even when using a relative API base URL', async () => {
  const client = createApiClient({ baseUrl: '' })

  await assert.rejects(
    client.getJson('//other.example.test/path', validateObject),
    (error) => error.code === 'CONFIGURATION',
  )
})
