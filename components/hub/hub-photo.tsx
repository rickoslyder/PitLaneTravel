import Image from "next/image"
import type { HubPhoto } from "@/lib/hub-photos"
import { cn } from "@/lib/utils"

const linkClass = "underline underline-offset-2"

/**
 * The site's credit line, kept small: "Photo: author, licence, via source".
 * Every link goes to the file page or the licence text.
 */
export function HubPhotoCredit({
  photo,
  className
}: {
  photo: HubPhoto
  className?: string
}) {
  return (
    <p
      className={cn("text-muted-foreground text-small leading-snug", className)}
    >
      Photo:{" "}
      <a
        href={photo.sourceUrl}
        className={linkClass}
        rel="noopener noreferrer"
        target="_blank"
      >
        {photo.author}
      </a>
      ,{" "}
      <a
        href={photo.licenceUrl}
        className={linkClass}
        rel="license noopener noreferrer"
        target="_blank"
      >
        {photo.licence}
      </a>
      , via{" "}
      <a
        href={photo.sourceUrl}
        className={linkClass}
        rel="noopener noreferrer"
        target="_blank"
      >
        {photo.sourceName}
      </a>
    </p>
  )
}

/** A photograph at a fixed ratio, filling its container. */
export function HubPhotoImage({
  photo,
  sizes,
  priority = false,
  className
}: {
  photo: HubPhoto
  sizes: string
  priority?: boolean
  className?: string
}) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      priority={priority}
      className={cn("size-full object-cover", className)}
    />
  )
}

/** A photograph with its credit directly under it. */
export function HubPhotoFigure({
  photo,
  sizes,
  priority,
  caption,
  className,
  imageClassName
}: {
  photo: HubPhoto
  sizes: string
  priority?: boolean
  caption?: React.ReactNode
  className?: string
  imageClassName?: string
}) {
  return (
    <figure className={cn("space-y-1.5", className)}>
      <div
        className={cn(
          "bg-muted aspect-[16/10] overflow-hidden rounded-lg",
          imageClassName
        )}
      >
        <HubPhotoImage photo={photo} sizes={sizes} priority={priority} />
      </div>
      <figcaption className="space-y-0.5">
        {caption ? (
          <p className="text-muted-foreground text-small">{caption}</p>
        ) : null}
        <HubPhotoCredit photo={photo} />
      </figcaption>
    </figure>
  )
}
