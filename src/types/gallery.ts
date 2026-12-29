export interface GalleryFolder {
  id: string
  name: string
  parentId?: string | null
}

export interface GalleryImage {
  id: string
  name: string
  mimeType: string
  imageUrl: string
}
