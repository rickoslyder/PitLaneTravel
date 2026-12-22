"use client"

import Link from "next/link"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"

export function HeroActions() {
  return (
    <div className="hp-hero-actions" data-hero-cta-cluster="">
      <Link
        className="rg-btn rg-btn-white hp-hero-primary"
        href="/races"
        onClick={() =>
          captureAnalyticsEvent({ event: "hero calendar CTA clicked" })
        }
      >
        Find your race
      </Link>
      <Link
        className="rg-btn rg-btn-ghost hp-hero-secondary"
        href="/races/compare"
        onClick={() =>
          captureAnalyticsEvent({ event: "hero compare CTA clicked" })
        }
      >
        Compare races
      </Link>
    </div>
  )
}
