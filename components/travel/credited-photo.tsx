import Image from "next/image"
import type { LicensedHubPhoto } from "@/lib/travel-hub-photos"
import { cn } from "@/lib/utils"

export function CreditedPhoto({
  photo,
  className,
  imageClassName,
  priority = false,
  hideCaption = false
}: {
  photo: LicensedHubPhoto
  className?: string
  imageClassName?: string
  priority?: boolean
  hideCaption?: boolean
}) {
  return (
    <figure className={cn("min-w-0", className)}>
      <div className="relative overflow-hidden rounded-lg">
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes={photo.sizes}
          priority={priority}
          className={cn("size-full object-cover", imageClassName)}
        />
      </div>
      {hideCaption ? null : (
        <figcaption
          className="text-muted-foreground text-small mt-1.5 leading-5"
          dangerouslySetInnerHTML={{ __html: photo.creditHtml }}
        />
      )}
    </figure>
  )
}
