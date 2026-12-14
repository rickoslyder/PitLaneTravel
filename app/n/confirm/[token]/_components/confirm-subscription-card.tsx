"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MailCheck
} from "lucide-react"
import {
  confirmNewsletterSubscription,
  type NewsletterConfirmResult
} from "@/actions/newsletter-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { brand } from "@/config/brand"
import {
  ALL_TOPICS_LABEL,
  formatFrequencySummary
} from "@/lib/newsletter/topic-keys"

export type ConfirmCardInitialState =
  | "ready"
  | "used"
  | "expired"
  | "unknown"
  | "unavailable"

export type ConfirmCardState =
  | { status: ConfirmCardInitialState; canRetry?: boolean }
  | Extract<NewsletterConfirmResult, { status: "confirmed" }>
  | { status: "disabled" }

interface ConfirmSubscriptionCardProps {
  token: string
  initialState: ConfirmCardInitialState
  confirmAction?: (token: string) => Promise<NewsletterConfirmResult>
}

export function ConfirmSubscriptionCardView({
  state,
  token,
  isSubmitting = false,
  onSubmit
}: {
  state: ConfirmCardState
  token: string
  isSubmitting?: boolean
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <div className="max-w-reading mx-auto w-full" aria-live="polite">
      <Card className="overflow-hidden">
        <div className="bg-brand h-1 w-full" aria-hidden="true" />

        {state.status === "ready" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-brand-tint text-brand-text flex size-11 items-center justify-center rounded-full">
                <MailCheck className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <p className="text-muted-foreground text-small font-medium uppercase tracking-wide">
                  Newsletter
                </p>
                <h1 className="text-h1 text-foreground font-bold">
                  Confirm your subscription
                </h1>
                <p className="text-muted-foreground text-lead">
                  Confirm your email address to start receiving confirmed race
                  date, ticket, and travel updates from {brand.name}.
                </p>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <form method="post" onSubmit={onSubmit}>
                <input type="hidden" name="token" value={token} />
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Confirming...
                    </>
                  ) : (
                    "Confirm my subscription"
                  )}
                </Button>
              </form>
              <p className="text-muted-foreground text-small">
                Nothing is activated until you click the button above.
              </p>
            </CardContent>
          </>
        ) : null}

        {state.status === "confirmed" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-muted text-success flex size-11 items-center justify-center rounded-full">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <p className="text-muted-foreground text-small font-medium uppercase tracking-wide">
                  Subscription active
                </p>
                <h1 className="text-h1 text-foreground font-bold">
                  You&apos;re subscribed
                </h1>
                <p className="text-muted-foreground text-lead">
                  Your email address is confirmed. You will receive {brand.name}{" "}
                  race updates matching the choices below.
                </p>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="bg-muted/60 space-y-4 rounded-lg border p-4">
                <div className="space-y-2">
                  <h2 className="text-muted-foreground text-small font-medium uppercase tracking-wide">
                    Your topics
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {(state.topicLabels.length > 0
                      ? state.topicLabels
                      : [ALL_TOPICS_LABEL]
                    ).map(label => (
                      <Badge key={label} variant="secondary">
                        {label}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 border-t pt-3">
                  <h2 className="text-muted-foreground text-small font-medium uppercase tracking-wide">
                    Delivery
                  </h2>
                  <p className="text-foreground text-body">
                    {formatFrequencySummary({
                      frequencyInstant: state.frequencyInstant,
                      frequencyWeekly: state.frequencyWeekly
                    })}
                  </p>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href={state.preferencesUrl}>Manage preferences</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/races">Browse races</Link>
              </Button>
            </CardFooter>
          </>
        ) : null}

        {state.status === "used" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-muted text-muted-foreground flex size-11 items-center justify-center rounded-full">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-h1 text-foreground font-bold">
                  This link has already been used
                </h1>
                <p className="text-muted-foreground text-lead">
                  This confirmation link was already used, so no changes were
                  made. If you already confirmed, your subscription is active
                  and you can update your choices from any {brand.name} email.
                </p>
              </div>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="outline" size="lg">
                <Link href="/races">Browse races</Link>
              </Button>
            </CardFooter>
          </>
        ) : null}

        {state.status === "expired" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-muted text-warning flex size-11 items-center justify-center rounded-full">
                <Clock className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-h1 text-foreground font-bold">
                  This confirmation link has expired
                </h1>
                <p className="text-muted-foreground text-lead">
                  Confirmation links stay active for 7 days, so no changes were
                  made. Sign up again on {brand.name} to request a new
                  confirmation link.
                </p>
              </div>
            </CardHeader>
            <CardFooter>
              <Button asChild size="lg">
                <Link href="/">Back to {brand.name}</Link>
              </Button>
            </CardFooter>
          </>
        ) : null}

        {state.status === "unknown" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-muted text-destructive flex size-11 items-center justify-center rounded-full">
                <AlertCircle className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-h1 text-foreground font-bold">
                  This confirmation link isn&apos;t valid
                </h1>
                <p className="text-muted-foreground text-lead">
                  We could not match this confirmation link, so no changes were
                  made. Check that you opened the full link from your email, or
                  sign up again for a new one.
                </p>
              </div>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="outline" size="lg">
                <Link href="/">Back to {brand.name}</Link>
              </Button>
            </CardFooter>
          </>
        ) : null}

        {state.status === "unavailable" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-muted text-destructive flex size-11 items-center justify-center rounded-full">
                <AlertCircle className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-h1 text-foreground font-bold">
                  We couldn&apos;t confirm right now
                </h1>
                <p className="text-muted-foreground text-lead">
                  A temporary issue stopped us from completing your
                  confirmation. Your link was not used, so please try again in a
                  moment.
                </p>
              </div>
            </CardHeader>
            <CardFooter className="flex flex-wrap gap-3">
              {state.canRetry ? (
                <form method="post" onSubmit={onSubmit}>
                  <input type="hidden" name="token" value={token} />
                  <Button type="submit" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Confirming..." : "Try again"}
                  </Button>
                </form>
              ) : null}
              <Button asChild variant="outline" size="lg">
                <Link href="/">Back to {brand.name}</Link>
              </Button>
            </CardFooter>
          </>
        ) : null}

        {state.status === "disabled" ? (
          <>
            <CardHeader className="space-y-4">
              <div className="bg-muted text-muted-foreground flex size-11 items-center justify-center rounded-full">
                <AlertCircle className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-h1 text-foreground font-bold">
                  Newsletter signup is not available yet
                </h1>
                <p className="text-muted-foreground text-lead">
                  No changes were made. Check back soon for {brand.name} race
                  updates.
                </p>
              </div>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="outline" size="lg">
                <Link href="/">Back to {brand.name}</Link>
              </Button>
            </CardFooter>
          </>
        ) : null}
      </Card>
    </div>
  )
}

export function ConfirmSubscriptionCard({
  token,
  initialState,
  confirmAction = confirmNewsletterSubscription
}: ConfirmSubscriptionCardProps) {
  const [state, setState] = useState<ConfirmCardState>({
    status: initialState
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      const result = await confirmAction(token)
      if (result.status === "unavailable") {
        setState({ status: "unavailable", canRetry: true })
      } else {
        setState(result)
      }
    } catch {
      setState({ status: "unavailable", canRetry: true })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ConfirmSubscriptionCardView
      state={state}
      token={token}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  )
}
