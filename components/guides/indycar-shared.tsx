/** Pieces shared by the two IndyCar guide templates. */

import { AffiliateAdTag } from "@/components/affiliate-ad-tag"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import { IndyCarVenueArt } from "@/components/indycar/indycar-venue-art"
import type { CircuitType } from "@/data/indycar-circuit-types"
import type { IndycarGuidePhoto } from "@/data/guides/indycar-guide-photos"
import { guideAffiliateRel } from "@/lib/guide-links"
import Link from "next/link"
import type { ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import "@/styles/indycar-guides.css"

/** The venue of the guide that places photos and maps with these pieces. */
export const GUIDE_VENUE = {
  slug: "indianapolis-motor-speedway",
  name: "Indianapolis Motor Speedway"
}

/** One line of guide markdown, without a wrapping paragraph. */
export function Inline({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        ...demotedMarkdownHeadings,
        p: ({ children }) => <>{children}</>,
        a: ({ href, children }) => {
          if (href?.startsWith("/")) return <Link href={href}>{children}</Link>
          // Same markup as the other guides: sponsored rel and the Ad badge.
          const rel = href ? guideAffiliateRel(href) : null
          if (href && rel) {
            return (
              <>
                <a href={href} target="_blank" rel={rel}>
                  {children}
                </a>
                {"\u00a0"}
                <AffiliateAdTag />
              </>
            )
          }
          return <a href={href}>{children}</a>
        }
      }}
    >
      {children}
    </ReactMarkdown>
  )
}

export function PhotoCreditLine({ photo }: { photo: IndycarGuidePhoto }) {
  // CC BY and BY-SA ask for the crop to be said. CC0 asks for nothing.
  const cropped = photo.licence.startsWith("CC BY")
  return (
    <>
      Photo:{" "}
      <a href={photo.commonsUrl} target="_blank" rel="noopener noreferrer">
        {photo.author}
      </a>
      ,{" "}
      <a
        href={photo.licenceUrl}
        target="_blank"
        rel="license noopener noreferrer"
      >
        {photo.licence}
      </a>
      {cropped ? " (cropped)" : null}, via Wikimedia Commons
    </>
  )
}

/** A photo module. Without a photo it shows the Speedway's track outline. */
export function PhotoSlot({
  photo,
  ratio = "4 / 3",
  caption,
  className = ""
}: {
  photo: IndycarGuidePhoto | null
  ratio?: string
  caption?: string
  className?: string
}) {
  return (
    <figure className={`icg-photo ${className}`}>
      {photo ? (
        // Plain img: a small, already sized WebP served from this site.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
          style={{ aspectRatio: ratio }}
        />
      ) : (
        <IndyCarVenueArt venue={GUIDE_VENUE} shape="photo" />
      )}
      {photo || caption ? (
        <figcaption>
          {caption ? <p className="text-sm">{caption}</p> : null}
          {photo ? (
            <p className="attribution">
              <PhotoCreditLine photo={photo} />
            </p>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  )
}

/** The guide hero without a race photo: copper tile and layout glyph. */
export function HeroTile({
  circuitType,
  children
}: {
  circuitType: CircuitType
  children: ReactNode
}) {
  return (
    <div className="icg-hero" data-hero-tile="">
      <div className="icg-hero-art" aria-hidden="true">
        <CircuitTypeGlyph type={circuitType} />
      </div>
      <div className="icg-hero-inner">{children}</div>
    </div>
  )
}
