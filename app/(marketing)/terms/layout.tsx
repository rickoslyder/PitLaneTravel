import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/terms",
  heading: "Terms and conditions",
  description:
    "The terms that apply when you use PitLane Travel and the third-party providers it links to."
})

export default function TermsLayout({ children }: { children: ReactNode }) {
  return children
}
