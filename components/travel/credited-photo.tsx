import Image from "next/image"
import type { LicensedHubPhoto } from "@/lib/travel-hub-photos"
import { cn } from "@/lib/utils"

export function CreditedPhoto({
  photo,
  className,
  imageClassName,
  priority = false
}: {
  photo: LicensedHubPhoto
  className?: string
  imageClassName?: string
  priority?: boolean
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
      <figcaption
        className="text-muted-foreground mt-1.5 text-[0.8125rem] leading-5"
        dangerouslySetInnerHTML={{ __html: photo.creditHtml }}
      />
    </figure>
  )
}
