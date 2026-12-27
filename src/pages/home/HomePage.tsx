import { useEffect, useState } from 'react'
import type { GalleryFolder, GalleryImage } from '../../types/gallery.ts'
import { getGalleryFolders, getGalleryImages } from '../../services/api/gallery-api.ts'
import { getGalleryErrorMessage } from './gallery-ui.ts'

export function HomePage() {
  const [folders, setFolders] = useState<GalleryFolder[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState('')
  const [foldersLoading, setFoldersLoading] = useState(true)
  const [foldersError, setFoldersError] = useState<string | null>(null)
  const [foldersRetry, setFoldersRetry] = useState(0)

  const [images, setImages] = useState<GalleryImage[]>([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [imagesError, setImagesError] = useState<string | null>(null)
  const [imagesRetry, setImagesRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadFolders() {
      setFoldersLoading(true)
      setFoldersError(null)

      try {
        const result = await getGalleryFolders(controller.signal)
        if (controller.signal.aborted) return

        setFolders(result)
        setSelectedFolderId((current) => {
          return current && result.some((folder) => folder.id === current)
            ? current
            : (result[0]?.id ?? '')
        })
      } catch (error) {
        if (!controller.signal.aborted) {
          setFoldersError(getGalleryErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setFoldersLoading(false)
        }
      }
    }

    void loadFolders()
    return () => controller.abort()
  }, [foldersRetry])

  useEffect(() => {
    if (!selectedFolderId) {
      setImages([])
      setImagesLoading(false)
      setImagesError(null)
      return
    }

    const controller = new AbortController()

    async function loadImages() {
      setImages([])
      setImagesLoading(true)
      setImagesError(null)

      try {
        const result = await getGalleryImages(selectedFolderId, controller.signal)
        if (!controller.signal.aborted) {
          setImages(result)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setImagesError(getGalleryErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setImagesLoading(false)
        }
      }
    }

    void loadImages()
    return () => controller.abort()
  }, [selectedFolderId, imagesRetry])

  return (
    <main className="min-h-screen bg-ink text-paper">
      <section className="mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-between px-6 py-8 md:px-12">
        <header className="flex items-center justify-between gap-4">
          <a className="font-display text-xl tracking-[0.18em]" href="/" aria-label="Artsy By Sam home">
            ARTSY BY SAM
          </a>
          <span className="text-right text-xs uppercase tracking-[0.25em] text-paper/60">
            Photography & films
          </span>
        </header>

        <div className="max-w-4xl py-24">
          <p className="mb-6 text-xs uppercase tracking-[0.35em] text-accent">Stories in stillness</p>
          <h1 className="font-display text-6xl leading-[0.98] md:text-8xl">
            Every frame
            <br />
            tells a story.
          </h1>
          <p className="mt-8 max-w-lg text-base leading-8 text-paper/65 md:text-lg">
            Honest moments. Beautifully observed. A growing collection of people, places, and
            memories worth keeping.
          </p>
          <a
            className="mt-9 inline-flex items-center border-b border-accent pb-2 text-xs uppercase tracking-[0.22em] text-accent transition-colors hover:text-paper"
            href="#gallery"
          >
            Explore the gallery <span aria-hidden="true" className="ml-3">↓</span>
          </a>
        </div>

        <footer className="flex items-center justify-between border-t border-paper/15 pt-5 text-xs text-paper/45">
          <span>© {new Date().getFullYear()} Artsy By Sam</span>
          <span>Made to remember.</span>
        </footer>
      </section>

      <section id="gallery" aria-labelledby="gallery-title" className="mx-auto max-w-7xl px-6 pb-24 pt-12 md:px-12">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-paper/15 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-accent">Selected moments</p>
            <h2 id="gallery-title" className="font-display text-4xl md:text-5xl">The gallery</h2>
          </div>
          {folders.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Choose a gallery">
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  aria-pressed={selectedFolderId === folder.id}
                  onClick={() => {
                    if (selectedFolderId !== folder.id) {
                      setSelectedFolderId(folder.id)
                      setImagesRetry(0)
                    }
                  }}
                  className={`border px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors focus-visible:outline-offset-4 ${
                    selectedFolderId === folder.id
                      ? 'border-accent bg-accent text-ink'
                      : 'border-paper/20 text-paper/65 hover:border-accent hover:text-paper'
                  }`}
                >
                  {folder.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {foldersLoading && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" aria-label="Loading galleries">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="aspect-[4/5] animate-pulse bg-paper/10" />
            ))}
          </div>
        )}

        {!foldersLoading && foldersError && (
          <div role="alert" className="border border-paper/15 px-6 py-10 text-center">
            <p className="text-paper/75">{foldersError}</p>
            <button
              type="button"
              onClick={() => setFoldersRetry((value) => value + 1)}
              className="mt-5 border-b border-accent pb-1 text-xs uppercase tracking-[0.18em] text-accent"
            >
              Try again
            </button>
          </div>
        )}

        {!foldersLoading && !foldersError && folders.length === 0 && (
          <p className="py-16 text-center text-sm text-paper/55">
            The gallery is being prepared. Please visit again soon.
          </p>
        )}

        {!foldersLoading && !foldersError && folders.length > 0 && (
          <>
            {imagesLoading && (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" aria-label="Loading photos">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="aspect-[4/5] animate-pulse bg-paper/10" />
                ))}
              </div>
            )}

            {!imagesLoading && imagesError && (
              <div role="alert" className="border border-paper/15 px-6 py-10 text-center">
                <p className="text-paper/75">{imagesError}</p>
                <button
                  type="button"
                  onClick={() => setImagesRetry((value) => value + 1)}
                  className="mt-5 border-b border-accent pb-1 text-xs uppercase tracking-[0.18em] text-accent"
                >
                  Try again
                </button>
              </div>
            )}

            {!imagesLoading && !imagesError && images.length === 0 && (
              <p className="py-16 text-center text-sm text-paper/55">
                No photos in this collection yet.
              </p>
            )}

            {!imagesLoading && !imagesError && images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
                {images.map((image) => (
                  <figure key={image.id} className="group overflow-hidden bg-paper/5">
                    <div className="aspect-[4/5] overflow-hidden">
                      <img
                        src={image.imageUrl}
                        alt={image.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <figcaption className="truncate px-3 py-3 text-xs text-paper/55">
                      {image.name}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
