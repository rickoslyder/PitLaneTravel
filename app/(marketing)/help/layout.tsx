import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/help",
  heading: "Help",
  description:
    "Find the race calendar, race comparison and circuit travel guides, and answers to common questions about using PitLane Travel."
})

export default function HelpLayout({ children }: { children: ReactNode }) {
  return children
}
