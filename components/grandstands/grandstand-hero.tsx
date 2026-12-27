import { PhotoAttribution } from "@/components/photos/photo-attribution"
import type { ReactNode } from "react"
import type { GrandstandPhoto } from "@/lib/grandstand-media"

/**
 * The page opening for a grandstand guide: the circuit's own credited venue
 * photograph with the title over it from tablet width up, and under it on a
 * phone, so the title never sits on a busy part of the picture there.
 */
export function GrandstandHero({
  title,
  lede,
  photo,
  children
}: {
  title: ReactNode
  lede?: ReactNode
  photo: GrandstandPhoto
  children?: ReactNode
}) {
  return (
    <header data-grandstand-hero="" className="min-w-0 space-y-1.5">
      <div className="bg-muted relative grid min-w-0 overflow-hidden rounded-xl">
        <PhotoAttribution
          html={photo.creditHtml}
          corner="top-right"
          data-grandstand-hero-credit=""
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files with their own srcset */}
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1280px) 1200px, 100vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          fetchPriority="high"
          decoding="async"
          className="aspect-[16/9] h-auto w-full object-cover sm:aspect-[16/7] md:[grid-area:1/1]"
        />
        <div className="space-y-2 py-4 md:self-end md:bg-gradient-to-t md:from-black/80 md:via-black/45 md:to-transparent md:p-8 md:pt-24 md:[grid-area:1/1]">
          <h1 className="text-h1 text-foreground font-bold md:text-white">
            {title}
          </h1>
          {lede ? (
            <p className="text-muted-foreground text-lead md:text-white/90">
              {lede}
            </p>
          ) : null}
        </div>
      </div>
      {children}
    </header>
  )
}
