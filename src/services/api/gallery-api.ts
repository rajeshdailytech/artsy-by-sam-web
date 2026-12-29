import { ApiError } from '../../lib/api/api-error.ts'
import { createApiClient } from '../../lib/api/api-client.ts'
import type { GalleryFolder, GalleryImage } from '../../types/gallery.ts'

const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`Expected "${field}" to be a non-empty string.`)
  }

  return value
}

function parseFolders(payload: unknown): GalleryFolder[] {
  if (!Array.isArray(payload)) {
    throw new TypeError('Expected the folders response to be an array.')
  }

  return payload.map((item, index) => {
    if (!isRecord(item)) {
      throw new TypeError(`Folder at index ${index} must be an object.`)
    }

    return {
      id: requireNonEmptyString(item.id, 'id'),
      name: requireNonEmptyString(item.name, 'name'),
      parentId: typeof item.parentId === 'string' && item.parentId.trim() ? item.parentId : null,
    }
  })
}

function parseImages(payload: unknown): GalleryImage[] {
  if (!Array.isArray(payload)) {
    throw new TypeError('Expected the images response to be an array.')
  }

  return payload.map((item, index) => {
    if (!isRecord(item)) {
      throw new TypeError(`Image at index ${index} must be an object.`)
    }

    const imageUrl = requireNonEmptyString(item.imageUrl, 'imageUrl')
    let parsedUrl: URL

    try {
      parsedUrl = new URL(imageUrl)
    } catch (cause) {
      throw new TypeError(`Image at index ${index} has an invalid imageUrl.`, { cause })
    }

    if (parsedUrl.protocol !== 'https:') {
      throw new TypeError(`Image at index ${index} must use HTTPS.`)
    }

    return {
      id: requireNonEmptyString(item.id, 'id'),
      name: requireNonEmptyString(item.name, 'name'),
      mimeType: requireNonEmptyString(item.mimeType, 'mimeType'),
      imageUrl: parsedUrl.toString(),
    }
  })
}

export async function getGalleryFolders(signal?: AbortSignal): Promise<GalleryFolder[]> {
  return apiClient.getJson('/api/folders', parseFolders, signal)
}

export async function getGalleryImages(
  folderId: string,
  signal?: AbortSignal,
): Promise<GalleryImage[]> {
  if (!folderId.trim()) {
    throw new ApiError('A gallery folder ID is required.', 'CONFIGURATION')
  }

  const query = new URLSearchParams({ folderId })
  return apiClient.getJson(`/api/images?${query.toString()}`, parseImages, signal)
}
