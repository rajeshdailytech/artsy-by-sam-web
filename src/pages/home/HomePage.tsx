import { useEffect, useRef, useState } from 'react'
import type { GalleryFolder, GalleryImage } from '../../types/gallery.ts'
import { getGalleryFolders, getGalleryImages } from '../../services/api/gallery-api.ts'
import { getGalleryErrorMessage } from './gallery-ui.ts'
import { GalleryImageCard } from './GalleryImageCard.tsx'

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
  const [heroImageFailed, setHeroImageFailed] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null)
  const [showImageNames, setShowImageNames] = useState(true)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const lightboxDialogRef = useRef<HTMLElement>(null)
  const imageTriggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    async function loadFolders() {
      setFoldersLoading(true)
      setFoldersError(null)
      try {
        const result = await getGalleryFolders(controller.signal)
        if (controller.signal.aborted) return
        setFolders(result)
        const rootFolders = result.filter((folder) => !folder.parentId)
        setSelectedFolderId((current) =>
          current && result.some((folder) => folder.id === current) ? current : (rootFolders[0]?.id ?? ''),
        )
      } catch (error) {
        if (!controller.signal.aborted) setFoldersError(getGalleryErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setFoldersLoading(false)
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
          setHeroImageFailed(false)
          setSelectedImageIndex(null)
        }
      } catch (error) {
        if (!controller.signal.aborted) setImagesError(getGalleryErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setImagesLoading(false)
      }
    }
    void loadImages()
    return () => controller.abort()
  }, [selectedFolderId, imagesRetry])

  const rootFolders = folders.filter((folder) => !folder.parentId)
  const selectedFolder = folders.find((folder) => folder.id === selectedFolderId)
  const childFolders = folders.filter((folder) => folder.parentId === selectedFolderId)
  const folderPath = (() => {
    const path: typeof folders = []
    const visited = new Set<string>()
    let current = selectedFolder
    while (current && !visited.has(current.id)) {
      path.unshift(current)
      visited.add(current.id)
      current = current.parentId ? folders.find((folder) => folder.id === current?.parentId) : undefined
    }
    return path
  })()
  const heroImage = images[0]
  const activeImage = selectedImageIndex === null ? null : images[selectedImageIndex]

  function openImage(index: number, trigger: HTMLElement) {
    imageTriggerRef.current = trigger
    setSelectedImageIndex(index)
  }

  function closeLightbox() {
    setSelectedImageIndex(null)
  }

  function showPreviousImage() {
    setSelectedImageIndex((current) =>
      current === null || images.length === 0 ? current : (current - 1 + images.length) % images.length,
    )
  }

  function showNextImage() {
    setSelectedImageIndex((current) =>
      current === null || images.length === 0 ? current : (current + 1) % images.length,
    )
  }

  useEffect(() => {
    if (!activeImage) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedImageIndex(null)
        return
      }
      if (event.key === 'ArrowLeft') {
        setSelectedImageIndex((current) =>
          current === null || images.length === 0 ? current : (current - 1 + images.length) % images.length,
        )
        return
      }
      if (event.key === 'ArrowRight') {
        setSelectedImageIndex((current) =>
          current === null || images.length === 0 ? current : (current + 1) % images.length,
        )
        return
      }
      if (event.key === 'Tab') {
        const controls = lightboxDialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        if (!controls?.length) return
        const first = controls.item(0)
        const last = controls.item(controls.length - 1)
        if (!first || !last) return
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      imageTriggerRef.current?.focus()
    }
  }, [activeImage])

  return (
    <main className="classic-site">
      <header className="site-header">
        <div className="site-header__inner">
          <a className="wordmark" href="#top" aria-label="Artsy By Sam home">
            <span className="wordmark__name">Artsy <em>By Sam</em></span>
            <span className="wordmark__caption">PHOTOGRAPHY & STORIES</span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#top">Home</a><a href="#gallery">Portfolio</a><a href="#about">About</a>
          </nav>
          <a className="header-contact" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <section id="top" className="classic-hero">
        <div className="classic-hero__copy">
          <p className="eyebrow">THE ART OF HOLDING ON TO A MOMENT</p>
          <h1>Life, beautifully<br /><em>remembered.</em></h1>
          <p className="classic-hero__intro">Photographs that bring you back to the feeling, the people and the little details that make a moment yours.</p>
          <a className="text-link" href="#gallery">Discover the portfolio <span aria-hidden="true">↓</span></a>
          <span className="hero-index">01 <i /> A COLLECTION OF STORIES</span>
        </div>
        <div className="classic-hero__visual">
          {heroImage && !heroImageFailed ? (
            <button type="button" className="hero-image-button" onClick={(event) => openImage(0, event.currentTarget)} aria-label={`View full photo: ${heroImage.name}`}>
              <img src={heroImage.imageUrl} alt={heroImage.name} fetchPriority="high" decoding="async" onError={() => setHeroImageFailed(true)} />
              <span className="hero-image-expand" aria-hidden="true">VIEW PHOTO ↗</span>
            </button>
          ) : (
            <div className="hero-image-placeholder" role="img" aria-label="Artsy By Sam photography collection">
              <span>ARTSY BY SAM</span><span>EVERY FRAME TELLS A STORY</span>
            </div>
          )}
          <span className="image-note">MOMENTS, MADE TIMELESS</span>
        </div>
        <div className="hero-bottom-note"><span>EST. WITH LOVE</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section id="gallery" className="portfolio-section" aria-labelledby="gallery-title">
        <div className="section-heading">
          <div><p className="eyebrow">A FEW FAVOURITE FRAMES</p><h2 id="gallery-title">The portfolio<span>.</span></h2></div>
          <p className="section-heading__note">A considered collection of moments, stories and memories. Take your time and look around.</p>
        </div>
        <div className="gallery-toolbar">
          {folders.length > 0 && (
            <div className="gallery-filters" aria-label="Choose a gallery">
              {rootFolders.map((folder) => (
                <button key={folder.id} type="button" aria-pressed={selectedFolderId === folder.id}
                  onClick={() => { if (selectedFolderId !== folder.id) { setSelectedFolderId(folder.id); setImagesRetry(0) } }}>
                  {folder.name}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="image-name-toggle" aria-pressed={showImageNames}
            onClick={() => setShowImageNames((visible) => !visible)}>
            {showImageNames ? 'Hide photo names' : 'Show photo names'}
          </button>
        </div>
        {!foldersLoading && !foldersError && selectedFolder && (
          <nav className="folder-navigation" aria-label="Gallery folder path">
            <div className="folder-breadcrumbs">
              {folderPath.map((folder, index) => (
                <span key={folder.id}>
                  {index > 0 && <span aria-hidden="true"> / </span>}
                  <button type="button" aria-current={index === folderPath.length - 1 ? 'page' : undefined}
                    onClick={() => { setSelectedFolderId(folder.id); setImagesRetry(0) }}>{folder.name}</button>
                </span>
              ))}
            </div>
            {childFolders.length > 0 && (
              <div className="child-folder-list" aria-label="Subfolders">
                {childFolders.map((folder) => (
                  <button key={folder.id} type="button" className="child-folder-item"
                    onClick={() => { setSelectedFolderId(folder.id); setImagesRetry(0) }}>
                    <span aria-hidden="true">📁</span> {folder.name} <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            )}
          </nav>
        )}
        {foldersLoading && <div className="gallery-grid" aria-label="Loading galleries">{Array.from({ length: 6 }, (_, i) => <div key={i} className="gallery-skeleton" />)}</div>}
        {!foldersLoading && foldersError && <div role="alert" className="gallery-message"><p>{foldersError}</p><button type="button" onClick={() => setFoldersRetry((v) => v + 1)}>Try again</button></div>}
        {!foldersLoading && !foldersError && folders.length === 0 && <p className="gallery-message">The gallery is being prepared. Please visit again soon.</p>}
        {!foldersLoading && !foldersError && folders.length > 0 && (
          <>
            {imagesLoading && <div className="gallery-grid" aria-label="Loading photos">{Array.from({ length: 6 }, (_, i) => <div key={i} className="gallery-skeleton" />)}</div>}
            {!imagesLoading && imagesError && <div role="alert" className="gallery-message"><p>{imagesError}</p><button type="button" onClick={() => setImagesRetry((v) => v + 1)}>Try again</button></div>}
            {!imagesLoading && !imagesError && images.length === 0 && <p className="gallery-message">No photographs in this collection just yet.</p>}
            {!imagesLoading && !imagesError && images.length > 0 && <div className="gallery-grid">{images.map((image, index) => (
              <GalleryImageCard key={image.id} image={image} showName={showImageNames}
                onOpen={(trigger) => openImage(index, trigger)} />
            ))}</div>}
          </>
        )}
      </section>

      <section id="about" className="about-section">
        <div className="about-section__ornament" aria-hidden="true">✳</div>
        <p className="eyebrow">BEHIND THE LENS</p>
        <h2>Not just how it looked.<br /><em>How it felt.</em></h2>
        <p>The best photographs do more than capture a scene. They preserve a feeling, a connection and the details you may not notice until you look back. Artsy By Sam is a place for those meaningful frames and the stories they hold.</p>
        <a className="text-link" href="#gallery">Explore the stories <span aria-hidden="true">↗</span></a>
      </section>

      <section id="contact" className="contact-section">
        <p className="eyebrow">HAVE A STORY TO TELL?</p>
        <h2>Let’s make it<br /><em>memorable.</em></h2>
        <p>Thank you for spending a little time with our collection.</p>
        <a className="contact-link" href="#top">Back to the beginning <span aria-hidden="true">↑</span></a>
      </section>

      <footer className="site-footer">
        <a className="wordmark wordmark--footer" href="#top"><span className="wordmark__name">Artsy <em>By Sam</em></span><span className="wordmark__caption">PHOTOGRAPHY & STORIES</span></a>
        <span>© {new Date().getFullYear()} Artsy By Sam. All moments reserved.</span>
        <a href="#top">Back to top ↑</a>
      </footer>

      {activeImage && (
        <div className="lightbox-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) closeLightbox() }}>
          <section ref={lightboxDialogRef} className="lightbox-dialog" role="dialog" aria-modal="true" aria-label="Photo viewer">
            <button ref={closeButtonRef} type="button" className="lightbox-close" onClick={closeLightbox} aria-label="Close photo viewer">×</button>
            {images.length > 1 && <>
              <button type="button" className="lightbox-nav lightbox-previous" onClick={showPreviousImage} aria-label="Previous photo">‹</button>
              <button type="button" className="lightbox-nav lightbox-next" onClick={showNextImage} aria-label="Next photo">›</button>
            </>}
            <div className="lightbox-photo-wrap">
              <img src={activeImage.imageUrl} alt={activeImage.name} className="lightbox-photo" />
            </div>
            <div className="lightbox-caption">
              {showImageNames && <p>{activeImage.name}</p>}
              <span>{(selectedImageIndex ?? 0) + 1} / {images.length}</span>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
