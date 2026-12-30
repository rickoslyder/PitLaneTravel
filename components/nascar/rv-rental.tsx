"use client"

// Export names here can reach the page HTML, so none of them names the partner.
import { ExternalLink } from "lucide-react"
import { AffiliateAdTag, AffiliateAdWrap } from "@/components/affiliate-ad-tag"
import { AffiliateDisclosure } from "@/components/partners/affiliate-disclosure"
import {
  RVSHARE_AFFILIATE_REL,
  RVSHARE_PARTNER_NAME,
  rvshareUrlForVenue
} from "@/lib/rvshare-affiliate"
import { useUsVisitor } from "@/lib/units/us-visitor"

/** The rental link near a track, shown to US visitors only. */
export function RvRentalLink({
  venueSlug,
  trackName
}: {
  venueSlug: string
  trackName: string
}) {
  const isUs = useUsVisitor()
  const href = isUs ? rvshareUrlForVenue(venueSlug) : null
  if (!href) return null
  return (
    <p className="max-w-[70ch] text-sm">
      Thinking of renting an RV near {trackName}?{" "}
      <AffiliateAdWrap>
        <a
          href={href}
          target="_blank"
          rel={RVSHARE_AFFILIATE_REL}
          data-rvshare-link=""
          className="inline-flex min-h-11 items-center gap-1.5 font-medium underline underline-offset-4"
        >
          See RV rentals on RVshare
          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
        </a>{" "}
        <AffiliateAdTag />
      </AffiliateAdWrap>
    </p>
  )
}

/**
 * The camping block's single disclosure. It names the rental partner only when
 * the rental link is on the page.
 */
export function CampingDisclosure({
  venueSlug,
  partners
}: {
  venueSlug: string
  partners: readonly string[]
}) {
  const isUs = useUsVisitor()
  const named =
    isUs && rvshareUrlForVenue(venueSlug)
      ? [...partners, RVSHARE_PARTNER_NAME]
      : [...partners]
  return <AffiliateDisclosure partners={named} />
}
