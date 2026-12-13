import { ChevronDown } from "lucide-react"
import {
  GRANDSTAND_DIAGRAM_SIZES,
  grandstandDiagramSrc,
  type GrandstandDiagram
} from "@/data/grandstand-diagrams"

const { desktop, mobile } = GRANDSTAND_DIAGRAM_SIZES

/**
 * The expandable "Where it sits" drawing on a grandstand card: its own file
 * for phones and desktops, light and dark. Only the file on screen is
 * downloaded, and only once the card is opened.
 */
export function GrandstandDiagramFigure({
  diagram
}: {
  diagram: GrandstandDiagram
}) {
  return (
    <details className="group min-w-0" data-grandstand-diagram={diagram.stem}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span className="underline underline-offset-4">Where it sits</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 group-open:rotate-180"
        />
      </summary>
      <figure className="min-w-0 space-y-2">
        {(["light", "dark"] as const).map(theme => (
          <picture
            key={theme}
            className={
              theme === "light" ? "block dark:hidden" : "hidden dark:block"
            }
          >
            <source
              media="(min-width: 768px)"
              srcSet={grandstandDiagramSrc(diagram.stem, "desktop", theme)}
              width={desktop.width}
              height={desktop.height}
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized drawings with their own phone crop */}
            <img
              src={grandstandDiagramSrc(diagram.stem, "mobile", theme)}
              width={mobile.width}
              height={mobile.height}
              alt={diagram.alt}
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-md border"
            />
          </picture>
        ))}
        <figcaption className="space-y-1">
          <span className="block text-sm font-medium">{diagram.caption}</span>
          <span className="text-muted-foreground block text-sm">
            {diagram.see}
          </span>
          <span className="attribution block" data-map-credit="openstreetmap">
            Map data © OpenStreetMap contributors,{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              className="underline underline-offset-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              ODbL
            </a>
          </span>
        </figcaption>
      </figure>
    </details>
  )
}
