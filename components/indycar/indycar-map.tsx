import type { IndyCarVenueMaps, InlineMap } from "@/data/indycar-venue-maps"
import { cn } from "@/lib/utils"
import "@/styles/indycar-venue.css"

/** The credit under every venue map. */
export function IndyCarMapCredit({ note }: { note?: string }) {
  return (
    <p className="attribution" data-map-credit="openstreetmap">
      {note ? `${note} ` : null}©{" "}
      <a
        href="https://www.openstreetmap.org/copyright"
        className="underline underline-offset-2"
        target="_blank"
        rel="noopener noreferrer"
      >
        OpenStreetMap contributors
      </a>
      , ODbL. For location only. Not for navigation.
    </p>
  )
}

/**
 * One of our own venue drawings, inline so it follows the theme. `activeZone`
 * thickens that zone's line.
 */
export function IndyCarInlineMap({
  map,
  id,
  activeZone,
  className
}: {
  map: InlineMap
  id: string
  activeZone?: string | null
  className?: string
}) {
  const body = activeZone
    ? map.body.replaceAll(
        `data-zone="${activeZone}"`,
        `data-zone="${activeZone}" data-on=""`
      )
    : map.body
  return (
    <svg
      viewBox={map.viewBox}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
      className={cn("indycar-map block h-auto w-full rounded-md", className)}
      fontFamily="Inter, system-ui, sans-serif"
    >
      <title id={`${id}-title`}>{map.title}</title>
      <desc id={`${id}-desc`}>{map.desc}</desc>
      <g dangerouslySetInnerHTML={{ __html: body }} />
    </svg>
  )
}

/**
 * The getting-there map: its own file for phones and desktops, light and
 * dark. Only the file on screen is downloaded.
 */
export function IndyCarGettingThereMap({
  slug,
  map
}: {
  slug: string
  map: IndyCarVenueMaps["gettingThere"]
}) {
  const file = (size: "desktop" | "mobile", theme: "light" | "dark") =>
    `/maps/indycar/${slug}-getting-there-${size}-${theme}.svg`
  const alt = `${map.title}. ${map.desc}`
  return (
    <>
      {(["light", "dark"] as const).map(theme => (
        <picture
          key={theme}
          className={
            theme === "light" ? "block dark:hidden" : "hidden dark:block"
          }
        >
          <source
            media="(min-width: 768px)"
            srcSet={file("desktop", theme)}
            width={map.desktop.width}
            height={map.desktop.height}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- our own SVG drawing */}
          <img
            src={file("mobile", theme)}
            width={map.mobile.width}
            height={map.mobile.height}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
        </picture>
      ))}
    </>
  )
}
