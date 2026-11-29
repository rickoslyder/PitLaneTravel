import type { Metadata } from "next"
import { PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { homeCrumb, planCrumb } from "@/lib/breadcrumbs"
import { SignInForm } from "../../_components/clerk-forms"

export const metadata: Metadata = {
  title: "Sign in | PitLane Travel",
  robots: { index: false, follow: false }
}

export default function LoginPage() {
  return (
    <>
      <SiteBreadcrumb
        items={[homeCrumb, planCrumb, { name: "Sign in", path: "/login" }]}
      />
      <PageIntro
        title="Sign in"
        lede="Sign in to use My Trips, Trip Budget and Bookings."
      />
      <SignInForm />
    </>
  )
}
