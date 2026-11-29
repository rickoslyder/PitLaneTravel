import { staticPageMetadata } from "@/lib/static-page-metadata"
import type { ReactNode } from "react"

export const metadata = staticPageMetadata({
  path: "/cancellation",
  heading: "Cancellation policy",
  description:
    "How cancellations and refunds work for tickets, hotels and other bookings made through providers linked from PitLane Travel."
})

export default function CancellationLayout({
  children
}: {
  children: ReactNode
}) {
  return children
}
