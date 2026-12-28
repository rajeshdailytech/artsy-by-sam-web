import { useState } from 'react'
import type { GalleryImage } from '../../types/gallery.ts'

interface GalleryImageCardProps {
  image: GalleryImage
}

export function GalleryImageCard({ image }: GalleryImageCardProps) {
  const [hasError, setHasError] = useState(false)
  return (
    <figure className="group min-w-0">
      <div className="aspect-[4/5] overflow-hidden bg-[#e5e0d7]">
        {hasError ? (
          <div role="img" aria-label={`Image unavailable: ${image.name}`} className="flex h-full w-full items-center justify-center px-4 text-center text-xs text-[#81796d]">
            Photograph temporarily unavailable
          </div>
        ) : (
          <img src={image.imageUrl} alt={image.name} loading="lazy" decoding="async"
            sizes="(max-width: 767px) 50vw, 33vw" onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
        )}
      </div>
      <figcaption className="truncate pt-3 text-[10px] tracking-[0.08em] text-[#827a6e]">{image.name}</figcaption>
    </figure>
  )
}
