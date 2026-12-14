"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2, MailX, RotateCcw } from "lucide-react"
import { brand } from "@/config/brand"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import {
  confirmUnsubscribeAction,
  type ConfirmUnsubscribeActionResult
} from "../actions"

export interface UnsubscribeConfirmCardProps {
  token: string
  signupEnabled: boolean
  initialStatus?: "idle" | "confirmed"
  onConfirm?: (rawToken: string) => Promise<ConfirmUnsubscribeActionResult>
}

export function UnsubscribeConfirmCard({
  token,
  signupEnabled,
  initialStatus = "idle",
  onConfirm = confirmUnsubscribeAction
}: UnsubscribeConfirmCardProps) {
  const [status, setStatus] = useState<"idle" | "confirmed">(initialStatus)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const result = await onConfirm(token)
      if (result.status === "confirmed") {
        setStatus("confirmed")
      } else {
        setErrorMessage(result.message)
      }
    } catch {
      setErrorMessage(
        "We could not complete your request right now. Please try again in a moment."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (status === "confirmed") {
    return (
      <Card role="status" aria-live="polite" className="w-full">
        <CardHeader className="space-y-4">
          <div className="bg-success/10 text-success inline-flex size-11 items-center justify-center rounded-full">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-h2 leading-tight">
              <h2>You&apos;re unsubscribed</h2>
            </CardTitle>
            <CardDescription className="text-body text-muted-foreground">
              If this link matched a {brand.name} email subscription, it has
              been unsubscribed immediately. You will not receive further race
              alerts or weekly digests.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <div className="bg-muted space-y-2 rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <RotateCcw
                className="text-muted-foreground size-4 shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-body text-foreground font-semibold">
                Changed your mind?
              </h3>
            </div>
            <p className="text-small text-muted-foreground">
              {signupEnabled ? (
                <>
                  You can resubscribe at any time on the{" "}
                  <Link
                    href="/newsletter"
                    className="text-foreground font-medium underline underline-offset-4"
                  >
                    newsletter signup page
                  </Link>
                  . We will always send a fresh confirmation email before
                  restarting updates.
                </>
              ) : (
                <>
                  If you ever want race updates again, you can resubscribe on{" "}
                  {brand.name} at any time. We always ask you to confirm by
                  email before sending anything.
                </>
              )}
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/races">Browse race calendar</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Back to home</Link>
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="space-y-4">
        <div className="bg-brand-tint text-foreground inline-flex size-11 items-center justify-center rounded-full">
          <MailX className="size-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <CardTitle className="text-h2 leading-tight">
            <h2>Confirm you want to unsubscribe</h2>
          </CardTitle>
          <CardDescription className="text-body text-muted-foreground">
            Click below to stop {brand.name} race alerts and weekly digests for
            this link. We ask for one click here so automated email link
            scanners cannot unsubscribe you by mistake.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            className="border-destructive/40 bg-destructive/10 text-destructive text-small rounded-md border px-4 py-3"
          >
            {errorMessage}
          </div>
        ) : null}

        <form method="post" onSubmit={handleSubmit}>
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden="true"
                />
                Unsubscribing...
              </>
            ) : (
              "Confirm unsubscribe"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="border-t pt-6">
        <p className="text-small text-muted-foreground">
          Want to keep getting updates? Close this page or{" "}
          <Link
            href="/races"
            className="text-foreground font-medium underline underline-offset-4"
          >
            return to the race calendar
          </Link>
          .
        </p>
      </CardFooter>
    </Card>
  )
}
