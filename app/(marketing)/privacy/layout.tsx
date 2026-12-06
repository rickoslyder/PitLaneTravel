import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/privacy",
  heading: "Privacy policy",
  description:
    "What personal data PitLane Travel collects, how it is used and shared, and the choices you have about it."
})

export default function PrivacyLayout({ children }: { children: ReactNode }) {
  return children
}
