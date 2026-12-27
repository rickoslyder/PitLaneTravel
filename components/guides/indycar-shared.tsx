/** Pieces shared by the two IndyCar guide templates. */

import { PhotoAttribution } from "@/components/photos/photo-attribution"
import { AffiliateAdTag } from "@/components/affiliate-ad-tag"
import {
  GuideHeroVisual,
  type GuideHeroModel
} from "@/components/guides/guide-hero"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import { IndyCarVenueArt } from "@/components/indycar/indycar-venue-art"
import type { CircuitType } from "@/data/indycar-circuit-types"
import type { IndycarGuidePhoto } from "@/data/guides/indycar-guide-photos"
import { resolveGuidePhoto } from "@/lib/guide-photos"
import { guideAffiliateRel } from "@/lib/guide-links"
import Image from "next/image"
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
        <div className="relative">
          {/* Plain img: a small, already sized WebP served from this site. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            decoding="async"
            style={{ aspectRatio: ratio }}
          />
          <PhotoAttribution>
            <p>
              <PhotoCreditLine photo={photo} />
            </p>
          </PhotoAttribution>
        </div>
      ) : (
        <IndyCarVenueArt venue={GUIDE_VENUE} shape="photo" />
      )}
      {caption ? (
        <figcaption>
          <p className="text-sm">{caption}</p>
        </figcaption>
      ) : null}
    </figure>
  )
}

/** The guide's hero image slot, framed like the template's other cards. */
export function GuideHeroBand({ hero }: { hero: GuideHeroModel }) {
  if (hero.kind === "figure" || hero.kind === "template") return null
  return (
    <div className="icg-hero-venues" data-guide-hero-band="">
      <GuideHeroVisual hero={hero} />
    </div>
  )
}

/**
 * A race card opens with its venue's credited photograph. The hero file of
 * the venue is the smallest copy the site holds of it.
 */
export function RaceCardPhoto({ circuitSlug }: { circuitSlug: string }) {
  const photo = resolveGuidePhoto(
    { circuitSlug, indycarSlot: "hero", alt: "" },
    "card"
  )
  if (!photo) return null
  return (
    <figure className="icg-racephoto" data-race-card-photo={circuitSlug}>
      <div className="icg-racephoto-frame">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1024px) 36rem, 100vw"
          style={{ objectFit: "cover" }}
        />
        <PhotoAttribution html={photo.creditHtml} />
      </div>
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
