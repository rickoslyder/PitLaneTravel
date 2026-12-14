import Link from "next/link"
import { NEUTRAL_INVALID_TOKEN_MESSAGE } from "@/lib/newsletter/preferences-summary"
import { Card, CardContent } from "@/components/ui/card"
import { PageIntro } from "@/components/design/page-intro"

export function NewsletterPreferencesInvalidView() {
  return (
    <div className="max-w-reading mx-auto w-full">
      <PageIntro
        eyebrow="Newsletter preferences"
        title="This preferences link isn't active"
      />
      <Card>
        <CardContent className="space-y-4 pt-6">
          <p className="text-body text-foreground">
            {NEUTRAL_INVALID_TOKEN_MESSAGE}
          </p>
          <p className="text-small text-muted-foreground">
            No changes have been made.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="text-foreground hover:text-brand-text text-small inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              Return to PitLane Travel
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
