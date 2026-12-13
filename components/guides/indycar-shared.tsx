/** Pieces shared by the two IndyCar guide templates, and their empty states. */

import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import type { CircuitType } from "@/data/indycar-circuit-types"
import type { IndycarGuidePhoto } from "@/data/guides/indycar-guide-photos"
import { Camera, MapPin } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import "@/styles/indycar-guides.css"

/** One line of guide markdown, without a wrapping paragraph. */
export function Inline({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        ...demotedMarkdownHeadings,
        p: ({ children }) => <>{children}</>,
        a: ({ href, children }) =>
          href?.startsWith("/") ? (
            <Link href={href}>{children}</Link>
          ) : (
            <a href={href}>{children}</a>
          )
      }}
    >
      {children}
    </ReactMarkdown>
  )
}

function Slot({
  kind,
  title,
  text,
  ratio
}: {
  kind: "photo" | "map"
  title: string
  text: string
  ratio: string
}) {
  const Icon = kind === "photo" ? Camera : MapPin
  return (
    <div
      className="icg-slot"
      data-placeholder={kind}
      style={{ aspectRatio: ratio }}
    >
      <Icon aria-hidden="true" className="icg-brand size-6" />
      <p className="font-semibold">{title}</p>
      <p className="text-muted-foreground max-w-[40ch] text-sm">{text}</p>
    </div>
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

/** A photo module, or a placeholder of the same size until there is one. */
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
        <Slot
          kind="photo"
          ratio={ratio}
          title="Photo coming soon"
          text="We only use photos we have permission to publish."
        />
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

export function MapSlot({ ratio }: { ratio: string }) {
  return (
    <Slot
      kind="map"
      ratio={ratio}
      title="Getting-there map being drawn"
      text="The directions below still apply."
    />
  )
}

/** The hero while no race photo is placed: copper tile and layout glyph. */
export function HeroTile({
  circuitType,
  children
}: {
  circuitType: CircuitType
  children: ReactNode
}) {
  return (
    <div className="icg-hero" data-placeholder="hero">
      <div className="icg-hero-art" aria-hidden="true">
        <CircuitTypeGlyph type={circuitType} />
      </div>
      <div className="icg-hero-inner">
        {children}
        <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-sm">
          <Camera aria-hidden="true" className="size-4" />
          Race photo coming soon.
        </p>
      </div>
    </div>
  )
}
