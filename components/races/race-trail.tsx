import { RacesAdminLinks } from "@/app/races/_components/races-admin-links"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import type { RaceTrailCrumb } from "@/lib/race-trail"
import { Suspense } from "react"

/** Race-route breadcrumb: the site breadcrumb plus admin shortcuts. */
export function RaceTrail({ items }: { items: readonly RaceTrailCrumb[] }) {
  return (
    <SiteBreadcrumb
      items={items}
      trailing={
        <Suspense fallback={null}>
          <RacesAdminLinks />
        </Suspense>
      }
    />
  )
}
