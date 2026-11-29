import type { Metadata } from "next"
import { PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { homeCrumb, planCrumb } from "@/lib/breadcrumbs"
import { SignUpForm } from "../../_components/clerk-forms"

export const metadata: Metadata = {
  title: "Create an account | PitLane Travel",
  robots: { index: false, follow: false }
}

export default function SignUpPage() {
  return (
    <>
      <SiteBreadcrumb
        items={[
          homeCrumb,
          planCrumb,
          { name: "Create an account", path: "/signup" }
        ]}
      />
      <PageIntro
        title="Create an account"
        lede="An account keeps your trips, budgets and bookings in one place."
      />
      <SignUpForm />
    </>
  )
}
