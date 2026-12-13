import { BRAND_COLORS } from "@/lib/brand-colors"
import type { TrackMapRecord } from "@/data/track-maps"

const OSM_COPYRIGHT = "https://www.openstreetmap.org/copyright"

/**
 * The SVG file is drawn in brand copper. Dark mode paints the same
 * outline in the lighter copper, because the site theme is a class
 * rather than the operating-system colour scheme.
 */
export function TrackMapArt({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="absolute inset-0" data-track-map-art="">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        data-track-map-src={src}
        className="absolute inset-0 size-full object-contain dark:opacity-0"
      />
      <div
        aria-hidden="true"
        data-track-map-dark=""
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundColor: BRAND_COLORS.dark.brand,
          WebkitMaskImage: `url("${src}")`,
          maskImage: `url("${src}")`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          WebkitMaskSize: "contain",
          maskSize: "contain"
        }}
      />
    </div>
  )
}

export function TrackMapCredit({ map }: { map: TrackMapRecord }) {
  if (map.source === "openstreetmap") {
    return (
      <p className="attribution" data-track-map-credit="">
        Map data ©{" "}
        <a href={OSM_COPYRIGHT} rel="noopener noreferrer" target="_blank">
          OpenStreetMap contributors
        </a>
        ,{" "}
        <a
          href={map.licenceUrl}
          rel="license noopener noreferrer"
          target="_blank"
        >
          {map.licence}
        </a>
      </p>
    )
  }

  return (
    <p className="attribution" data-track-map-credit="">
      Track drawing: {map.author},{" "}
      <a
        href={map.licenceUrl}
        rel="license noopener noreferrer"
        target="_blank"
      >
        {map.licence}
      </a>
      , via{" "}
      <a href={map.sourceUrl} rel="noopener noreferrer" target="_blank">
        Wikimedia Commons
      </a>
      . {map.note}
    </p>
  )
}
