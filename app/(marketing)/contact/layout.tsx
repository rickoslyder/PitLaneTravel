import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/contact",
  heading: "Contact",
  description:
    "Email the PitLane Travel team or use the contact form with questions about a race weekend, a guide or the site."
})

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children
}
