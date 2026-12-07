import {
  seatViewSrc,
  type SeatView,
  type SeatViewTheme
} from "@/data/seat-views"
import { cn } from "@/lib/utils"

const OSM_COPYRIGHT = "https://www.openstreetmap.org/copyright"
const WIDE = "(min-width: 768px)"

/**
 * One theme of a diagram: the 4:5 drawing on phones, the 16:9 one from 768px.
 * A lazy image that is not displayed is not downloaded, so only the theme on
 * screen is fetched.
 */
function ThemedDrawing({
  view,
  theme,
  className
}: {
  view: SeatView
  theme: SeatViewTheme
  className: string
}) {
  return (
    <picture className={className}>
      <source
        media={WIDE}
        type="image/webp"
        srcSet={seatViewSrc(view, "1600x900", theme, "webp")}
      />
      <source
        media={WIDE}
        type="image/svg+xml"
        srcSet={seatViewSrc(view, "1600x900", theme, "svg")}
      />
      <source
        type="image/webp"
        srcSet={seatViewSrc(view, "960x1200", theme, "webp")}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized drawings chosen by picture */}
      <img
        src={seatViewSrc(view, "960x1200", theme, "svg")}
        alt={view.alt}
        loading="lazy"
        decoding="async"
        className="aspect-[4/5] h-auto w-full rounded-md border md:aspect-video"
      />
    </picture>
  )
}

export function SeatViewCredit({ view }: { view: SeatView }) {
  return (
    <p className="attribution" data-seat-view-credit="">
      Track outline: © OpenStreetMap contributors,{" "}
      <a
        href={OSM_COPYRIGHT}
        target="_blank"
        rel="license noopener noreferrer"
        className="underline underline-offset-2"
      >
        ODbL
      </a>
      . Stand facts:{" "}
      {view.sources.map((source, index) => (
        <span key={source.url}>
          {index > 0 ? " and " : null}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {source.name}
          </a>
        </span>
      ))}
      . Sun and shade are estimates.
    </p>
  )
}

/** The diagram behind a disclosure titled with its caption. */
export function SeatViewDisclosure({
  view,
  className
}: {
  view: SeatView
  className?: string
}) {
  return (
    <details className={cn("min-w-0", className)} data-seat-view={view.stem}>
      <summary className="focus-visible:ring-brand min-h-11 cursor-pointer py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2">
        {view.caption}
      </summary>
      <figure aria-label={view.caption} className="space-y-1 pt-1">
        <ThemedDrawing
          view={view}
          theme="light"
          className="block dark:hidden"
        />
        <ThemedDrawing view={view} theme="dark" className="hidden dark:block" />
        <figcaption className="space-y-1">
          {view.correction ? (
            <p className="text-sm">{view.correction}</p>
          ) : null}
          <SeatViewCredit view={view} />
        </figcaption>
      </figure>
    </details>
  )
}
