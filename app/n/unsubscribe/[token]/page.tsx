import type { Metadata } from "next"
import Link from "next/link"
import { ShieldCheck, Clock, UserCheck } from "lucide-react"
import { brand } from "@/config/brand"
import { isNewsletterSignupEnabled } from "@/lib/newsletter/settings"
import { PageIntro } from "@/components/design/page-intro"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UnsubscribeConfirmCard } from "./_components/unsubscribe-confirm-card"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: `Unsubscribe | ${brand.name}`,
  description: `Stop receiving ${brand.name} race alerts and weekly digests.`,
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  referrer: "no-referrer"
}

export default async function UnsubscribePage({
  params
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const signupEnabled = isNewsletterSignupEnabled()

  return (
    <div className="space-y-8 pt-4">
      <PageIntro
        eyebrow="Newsletter"
        title="Unsubscribe from race updates"
        lede={`Stop receiving ${brand.name} race alerts and weekly digests.`}
      />

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
          <UnsubscribeConfirmCard token={token} signupEnabled={signupEnabled} />
        </div>

        <aside aria-label="What happens when you unsubscribe">
          <Card>
            <CardHeader>
              <CardTitle className="text-h3 leading-tight">
                <h2>What to expect</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Clock
                    className="text-muted-foreground mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-small text-foreground font-medium">
                      Immediate effect
                    </p>
                    <p className="text-small text-muted-foreground">
                      Your opt-out takes effect right away for weekly digests
                      and instant race alerts.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <UserCheck
                    className="text-muted-foreground mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-small text-foreground font-medium">
                      No sign-in needed
                    </p>
                    <p className="text-small text-muted-foreground">
                      You do not need an account to unsubscribe, and any saved{" "}
                      {brand.name} trips stay untouched.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck
                    className="text-muted-foreground mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-small text-foreground font-medium">
                      Opt-out record
                    </p>
                    <p className="text-small text-muted-foreground">
                      We keep a minimal opt-out record so we do not email you
                      again. See our{" "}
                      <Link
                        href="/privacy"
                        className="text-foreground underline underline-offset-4"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
