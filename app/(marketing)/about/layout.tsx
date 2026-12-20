import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/about",
  heading: "About",
  description:
    "Who runs PitLane Travel and what it covers: travel guides, seating advice and ticket links for Formula 1, MotoGP, IndyCar, NASCAR Cup Series, WEC and Formula E."
})

export default function AboutLayout({ children }: { children: ReactNode }) {
  return children
}
