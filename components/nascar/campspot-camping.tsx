import { ExternalLink } from "lucide-react"
import { AffiliateAdTag, AffiliateAdWrap } from "@/components/affiliate-ad-tag"
import { CampingDisclosure, RvRentalLink } from "@/components/nascar/rv-rental"
import {
  buildCampspotAffiliateUrl,
  CAMSPOT_AFFILIATE_REL,
  CAMSPOT_PARTNER_NAME
} from "@/lib/campspot-affiliate"

export function campspotPartners(extra: readonly string[] = []): string[] {
  return [...new Set([CAMSPOT_PARTNER_NAME, ...extra])]
}

export function CampspotCampingBlock({
  trackName,
  venueSlug,
  partners = []
}: {
  trackName: string
  venueSlug: string
  partners?: readonly string[]
}) {
  return (
    <aside
      data-campspot-camping=""
      data-analytics-placement="camping"
      className="bg-card min-w-0 space-y-3 rounded-lg border p-4 sm:p-5"
    >
      <div className="space-y-1">
        <h4 className="font-semibold">Nearby campgrounds and RV parks</h4>
        <p className="text-muted-foreground max-w-[70ch] text-sm">
          Campgrounds and RV parks listed on Campspot are separate from the
          track&apos;s own camping at {trackName}.
        </p>
      </div>
      <p className="max-w-[70ch] text-sm">
        Looking for a campsite or RV park near {trackName}?{" "}
        <AffiliateAdWrap>
          <a
            href={buildCampspotAffiliateUrl()}
            target="_blank"
            rel={CAMSPOT_AFFILIATE_REL}
            data-campspot-link=""
            className="inline-flex min-h-11 items-center gap-1.5 font-medium underline underline-offset-4"
          >
            Search nearby campgrounds on Campspot
            <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
          </a>{" "}
          <AffiliateAdTag />
        </AffiliateAdWrap>
      </p>
      <RvRentalLink venueSlug={venueSlug} trackName={trackName} />
      <CampingDisclosure
        venueSlug={venueSlug}
        partners={campspotPartners(partners)}
      />
    </aside>
  )
}
