import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/races/map",
  heading: "Race map",
  description:
    "Current and upcoming motorsport races on a world map, with links to each race guide."
})

export default function RacesMapLayout({ children }: { children: ReactNode }) {
  return children
}
