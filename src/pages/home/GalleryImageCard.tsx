import { useState } from 'react'
import type { GalleryImage } from '../../types/gallery.ts'

interface GalleryImageCardProps {
  image: GalleryImage
}

export function GalleryImageCard({ image }: GalleryImageCardProps) {
  const [hasError, setHasError] = useState(false)

  return (
    <figure className="group overflow-hidden bg-paper/5">
      <div className="aspect-[4/5] overflow-hidden">
        {hasError ? (
          <div
            role="img"
            aria-label={`Image unavailable: ${image.name}`}
            className="flex h-full w-full items-center justify-center bg-paper/10 px-4 text-center text-xs text-paper/55"
          >
            Image temporarily unavailable
          </div>
        ) : (
          <img
            src={image.imageUrl}
            alt={image.name}
            loading="lazy"
            decoding="async"
            sizes="(max-width: 767px) 50vw, 33vw"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <figcaption className="truncate px-3 py-3 text-xs text-paper/55">
        {image.name}
      </figcaption>
    </figure>
  )
}
