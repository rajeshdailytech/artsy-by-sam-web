import { useState } from 'react'
import type { GalleryImage } from '../../types/gallery.ts'

interface GalleryImageCardProps {
  image: GalleryImage
  showName: boolean
  onOpen: (trigger: HTMLButtonElement) => void
}

export function GalleryImageCard({ image, showName, onOpen }: GalleryImageCardProps) {
  const [hasError, setHasError] = useState(false)
  return (
    <figure className="group min-w-0">
      <div className="aspect-[4/5] overflow-hidden bg-[#e5e0d7]">
        {hasError ? (
          <div role="img" aria-label={`Image unavailable: ${image.name}`} className="flex h-full w-full items-center justify-center px-4 text-center text-xs text-[#81796d]">
            Photograph temporarily unavailable
          </div>
        ) : (
          <button type="button" className="gallery-image-button" onClick={(event) => onOpen(event.currentTarget)}
            aria-label={`View full photo: ${image.name}`}>
            <img src={image.imageUrl} alt={image.name} loading="lazy" decoding="async"
              sizes="(max-width: 767px) 50vw, 33vw" onError={() => setHasError(true)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
            <span className="gallery-image-open" aria-hidden="true">VIEW PHOTO ↗</span>
          </button>
        )}
      </div>
      {showName && <figcaption className="truncate pt-3 text-[10px] tracking-[0.08em] text-[#827a6e]">{image.name}</figcaption>}
    </figure>
  )
}
