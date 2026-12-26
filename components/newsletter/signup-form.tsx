"use client"

import { useId, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  X
} from "lucide-react"
import {
  subscribeToNewsletter,
  type NewsletterSignupResult
} from "@/actions/newsletter-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  describeTopicSelection,
  SERIES_CHIP_LABELS,
  topicKeyLabel,
  type SeriesTopicKey,
  type TopicKey
} from "@/lib/newsletter/circuit-catalog"
import {
  isValidPreferenceKey,
  SERIES_SLUGS,
  type SeriesSlug
} from "@/lib/newsletter/topic-keys"
import { cn } from "@/lib/utils"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
import { pageContextFromPathname } from "@/lib/analytics/events"

export const NEWSLETTER_FORM_CONSENT_TEXT =
  "Yes, email me PitLane Travel race updates. I can unsubscribe at any time."

export const NEWSLETTER_FORM_HONEYPOT_FIELD = "website"

export const NEWSLETTER_SUCCESS_HEADING = "Check your email to confirm"

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export type NewsletterFormFieldErrors = NonNullable<
  NewsletterSignupResult["fieldErrors"]
>

export interface ClientValidationInput {
  email: string
  consent: boolean
  frequencyWeekly: boolean
  frequencyInstant: boolean
}

export function validateSignupFormClient(
  input: ClientValidationInput
): NewsletterFormFieldErrors {
  const errors: NewsletterFormFieldErrors = {}
  const trimmedEmail = input.email.trim()

  if (!trimmedEmail || !SIMPLE_EMAIL_RE.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address."
  }
  if (!input.frequencyWeekly && !input.frequencyInstant) {
    errors.frequency = "Please choose at least one email frequency."
  }
  if (!input.consent) {
    errors.consent =
      "Please confirm you want to receive PitLane Travel race updates."
  }
  return errors
}

function dedupeValidTopics(keys: readonly string[]): TopicKey[] {
  const seen = new Set<string>()
  const result: TopicKey[] = []
  for (const key of keys) {
    if (isValidPreferenceKey(key) && !seen.has(key)) {
      seen.add(key)
      result.push(key as TopicKey)
    }
  }
  return result
}

export interface SignupFormProps {
  heading: string
  preselected?: readonly TopicKey[]
  sourcePath: string
  description?: string
  headingLevel?: "h2" | "h3"
  selectedTopics?: readonly TopicKey[]
  onSelectedTopicsChange?: (next: TopicKey[]) => void
  circuitLabels?: ReadonlyMap<string, string>
  showSeriesPicker?: boolean
  initialResult?: NewsletterSignupResult | null
  action?: (
    prevState: NewsletterSignupResult | null,
    formData: FormData
  ) => Promise<NewsletterSignupResult>
  className?: string
}

export function SignupForm({
  heading,
  preselected = [],
  sourcePath,
  description,
  headingLevel = "h2",
  selectedTopics: controlledTopics,
  onSelectedTopicsChange,
  circuitLabels,
  showSeriesPicker = true,
  initialResult = null,
  action = subscribeToNewsletter,
  className
}: SignupFormProps) {
  const idPrefix = useId()
  const headingId = `${idPrefix}-heading`
  const emailId = `${idPrefix}-email`
  const emailErrorId = `${idPrefix}-email-error`
  const topicsErrorId = `${idPrefix}-topics-error`
  const frequencyErrorId = `${idPrefix}-frequency-error`
  const weeklyId = `${idPrefix}-weekly`
  const instantId = `${idPrefix}-instant`
  const consentId = `${idPrefix}-consent`
  const consentErrorId = `${idPrefix}-consent-error`
  const honeypotId = `${idPrefix}-hp`

  const initialPreselected = useMemo(
    () => dedupeValidTopics(preselected),
    [preselected]
  )

  const [internalTopics, setInternalTopics] =
    useState<TopicKey[]>(initialPreselected)
  const [email, setEmail] = useState("")
  const [frequencyWeekly, setFrequencyWeekly] = useState(true)
  const [frequencyInstant, setFrequencyInstant] = useState(false)
  const [consent, setConsent] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [result, setResult] = useState<NewsletterSignupResult | null>(
    initialResult
  )
  const [clientErrors, setClientErrors] = useState<NewsletterFormFieldErrors>(
    {}
  )

  const isControlled = controlledTopics !== undefined
  const activeTopics = useMemo(
    () => dedupeValidTopics(isControlled ? controlledTopics : internalTopics),
    [controlledTopics, internalTopics, isControlled]
  )
  const activeTopicSet = useMemo(() => new Set(activeTopics), [activeTopics])

  const nonSeriesPreselected = useMemo(
    () => initialPreselected.filter(key => !key.startsWith("series:")),
    [initialPreselected]
  )

  const extraSelectedNonSeries = useMemo(
    () =>
      activeTopics.filter(
        key => !key.startsWith("series:") && !nonSeriesPreselected.includes(key)
      ),
    [activeTopics, nonSeriesPreselected]
  )

  const nonSeriesChips = useMemo(
    () => [...nonSeriesPreselected, ...extraSelectedNonSeries],
    [extraSelectedNonSeries, nonSeriesPreselected]
  )

  const updateTopics = (next: TopicKey[]) => {
    const clean = dedupeValidTopics(next)
    if (onSelectedTopicsChange) {
      onSelectedTopicsChange(clean)
    }
    if (!isControlled) {
      setInternalTopics(clean)
    }
  }

  const toggleTopic = (key: TopicKey) => {
    if (activeTopicSet.has(key)) {
      updateTopics(activeTopics.filter(item => item !== key))
    } else {
      updateTopics([...activeTopics, key])
    }
  }

  const fieldErrors: NewsletterFormFieldErrors = {
    ...(result?.fieldErrors ?? {}),
    ...clientErrors
  }
  const hasFieldErrors = Object.keys(fieldErrors).length > 0
  const showBannerError =
    result !== null &&
    !result.success &&
    !hasFieldErrors &&
    Boolean(result.message)

  const selectionSummary = describeTopicSelection(activeTopics, circuitLabels)

  const HeadingTag = headingLevel

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    const formData = new FormData(event.currentTarget)
    const honeypotValue = formData.get(NEWSLETTER_FORM_HONEYPOT_FIELD)
    const isHoneypotFilled =
      typeof honeypotValue === "string" && honeypotValue.trim().length > 0

    if (!isHoneypotFilled) {
      const nextErrors = validateSignupFormClient({
        email,
        consent,
        frequencyWeekly,
        frequencyInstant
      })
      if (Object.keys(nextErrors).length > 0) {
        setClientErrors(nextErrors)
        setResult(null)
        return
      }
    }

    setClientErrors({})
    setIsPending(true)

    try {
      const nextResult = await action(result, formData)
      setResult(nextResult)
      if (nextResult.success) {
        if (!isHoneypotFilled) {
          // Public page context only; the email, topics and consent text never
          // reach analytics.
          const page = pageContextFromPathname(sourcePath)
          captureAnalyticsEvent({
            event: "newsletter signup submitted",
            placement:
              page.page_type === "newsletter"
                ? "newsletter_page"
                : "inline_form",
            page_type: page.page_type,
            guide_slug: page.guide_slug
          })
        }
        setEmail("")
        setConsent(false)
      }
    } catch {
      setResult({
        success: false,
        message: "Something went wrong. Please try again in a moment.",
        validating: false
      })
    } finally {
      setIsPending(false)
    }
  }

  function handleResetAfterSuccess() {
    setResult(null)
    setClientErrors({})
  }

  return (
    <Card
      className={cn(
        "border-border bg-card text-card-foreground relative overflow-hidden shadow-sm",
        className
      )}
    >
      <CardContent className="p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex items-start gap-2.5">
            <span
              className="bg-brand-tint text-brand-text mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md"
              aria-hidden="true"
            >
              <Mail className="size-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <HeadingTag
                id={headingId}
                className="text-h3 text-foreground font-semibold tracking-tight"
              >
                {heading}
              </HeadingTag>
              {description ? (
                <p className="text-muted-foreground text-small">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {result?.success ? (
          <div
            role="status"
            aria-live="polite"
            className="border-success/40 bg-background mt-5 space-y-3 rounded-lg border p-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="text-success mt-0.5 size-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-1.5">
                <p className="text-foreground text-body font-semibold">
                  {NEWSLETTER_SUCCESS_HEADING}
                </p>
                <p className="text-muted-foreground text-small">
                  {result.message}
                </p>
                <p className="text-muted-foreground text-small">
                  Confirmation links expire after 7 days. Every email includes
                  links to update your topics or unsubscribe.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleResetAfterSuccess}
              className="min-h-[44px] w-full sm:w-auto"
            >
              Use a different email address
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby={headingId}
            aria-busy={isPending}
            className="mt-5 space-y-5"
          >
            <input type="hidden" name="sourceUrl" value={sourcePath} />
            <input
              type="hidden"
              name="frequencyWeekly"
              value={frequencyWeekly ? "true" : "false"}
            />
            <input
              type="hidden"
              name="frequencyInstant"
              value={frequencyInstant ? "true" : "false"}
            />
            {activeTopics.map(topic => (
              <input key={topic} type="hidden" name="topicKeys" value={topic} />
            ))}

            <div aria-hidden="true" className="sr-only">
              <label htmlFor={honeypotId}>Leave this field blank</label>
              <input
                id={honeypotId}
                name={NEWSLETTER_FORM_HONEYPOT_FIELD}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>

            {showBannerError ? (
              <div
                role="alert"
                aria-live="assertive"
                className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-md border p-3.5 text-sm dark:border-red-400/50 dark:bg-red-950/60 dark:text-red-200"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{result.message}</span>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor={emailId} className="text-small font-medium">
                Email address
              </Label>
              <Input
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                required
                disabled={isPending}
                value={email}
                onChange={event => {
                  setEmail(event.target.value)
                  if (clientErrors.email) {
                    setClientErrors(prev => {
                      const next = { ...prev }
                      delete next.email
                      return next
                    })
                  }
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? emailErrorId : undefined}
                className={cn(
                  "min-h-[44px]",
                  fieldErrors.email &&
                    "border-destructive focus-visible:ring-destructive dark:border-red-400"
                )}
              />
              {fieldErrors.email ? (
                <p
                  id={emailErrorId}
                  role="alert"
                  className="text-destructive text-small font-medium dark:text-red-300"
                >
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            {showSeriesPicker ? (
              <fieldset
                className="space-y-2.5"
                aria-describedby={
                  fieldErrors.topicKeys ? topicsErrorId : undefined
                }
              >
                <legend className="text-small text-foreground font-medium">
                  Topics
                </legend>
                {nonSeriesChips.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {nonSeriesChips.map(key => {
                      const selected = activeTopicSet.has(key)
                      const label = topicKeyLabel(key, { circuitLabels })
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={selected}
                          disabled={isPending}
                          onClick={() => toggleTopic(key)}
                          className={cn(
                            "focus-visible:ring-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50",
                            selected
                              ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                              : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                          )}
                        >
                          {selected ? (
                            <Check
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>{label}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <p className="text-muted-foreground text-small">
                    {nonSeriesChips.length > 0
                      ? "Add a series (optional):"
                      : "Pick series (leave blank for all six):"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SERIES_SLUGS.map((slug: SeriesSlug) => {
                      const key: SeriesTopicKey = `series:${slug}`
                      const selected = activeTopicSet.has(key)
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={selected}
                          disabled={isPending}
                          onClick={() => toggleTopic(key)}
                          className={cn(
                            "focus-visible:ring-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50",
                            selected
                              ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                              : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                          )}
                        >
                          {selected ? (
                            <Check
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>{SERIES_CHIP_LABELS[slug]}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
                <p className="text-muted-foreground text-small">
                  {selectionSummary}
                </p>
                {fieldErrors.topicKeys ? (
                  <p
                    id={topicsErrorId}
                    role="alert"
                    className="text-destructive text-small font-medium dark:text-red-300"
                  >
                    {fieldErrors.topicKeys}
                  </p>
                ) : null}
              </fieldset>
            ) : (
              <div className="border-border bg-muted/40 space-y-2 rounded-md border p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-small text-foreground font-medium">
                    Selected topics
                  </p>
                  {activeTopics.length > 0 ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => updateTopics([])}
                      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring text-small min-h-[44px] rounded px-2 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2"
                    >
                      Clear all
                    </button>
                  ) : null}
                </div>
                {activeTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {activeTopics.map(key => {
                      const label = topicKeyLabel(key, {
                        shortSeries: true,
                        circuitLabels
                      })
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={true}
                          aria-label={`Remove ${label}`}
                          disabled={isPending}
                          onClick={() => toggleTopic(key)}
                          className="border-primary bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50"
                        >
                          <span>{label}</span>
                          <X className="size-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      )
                    })}
                  </div>
                ) : null}
                <p className="text-muted-foreground text-small">
                  {selectionSummary}
                </p>
                {fieldErrors.topicKeys ? (
                  <p
                    id={topicsErrorId}
                    role="alert"
                    className="text-destructive text-small font-medium dark:text-red-300"
                  >
                    {fieldErrors.topicKeys}
                  </p>
                ) : null}
              </div>
            )}

            <fieldset
              className="space-y-2"
              aria-describedby={
                fieldErrors.frequency ? frequencyErrorId : undefined
              }
            >
              <legend className="text-small text-foreground font-medium">
                How often
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <label
                  htmlFor={weeklyId}
                  className={cn(
                    "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                    frequencyWeekly
                      ? "border-primary bg-muted/60"
                      : "border-input bg-background hover:bg-accent/50"
                  )}
                >
                  <input
                    id={weeklyId}
                    type="checkbox"
                    checked={frequencyWeekly}
                    disabled={isPending}
                    onChange={event => {
                      setFrequencyWeekly(event.target.checked)
                      if (clientErrors.frequency) {
                        setClientErrors(prev => {
                          const next = { ...prev }
                          delete next.frequency
                          return next
                        })
                      }
                    }}
                    className="border-input focus-visible:ring-ring mt-0.5 size-5 shrink-0 rounded accent-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="text-foreground text-small block font-medium">
                      Weekly digest
                    </span>
                    <span className="text-muted-foreground text-small block">
                      Thursdays. One roundup of confirmed changes.
                    </span>
                  </span>
                </label>

                <label
                  htmlFor={instantId}
                  className={cn(
                    "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                    frequencyInstant
                      ? "border-primary bg-muted/60"
                      : "border-input bg-background hover:bg-accent/50"
                  )}
                >
                  <input
                    id={instantId}
                    type="checkbox"
                    checked={frequencyInstant}
                    disabled={isPending}
                    onChange={event => {
                      setFrequencyInstant(event.target.checked)
                      if (clientErrors.frequency) {
                        setClientErrors(prev => {
                          const next = { ...prev }
                          delete next.frequency
                          return next
                        })
                      }
                    }}
                    className="border-input focus-visible:ring-ring mt-0.5 size-5 shrink-0 rounded accent-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="text-foreground text-small block font-medium">
                      Instant alerts
                    </span>
                    <span className="text-muted-foreground text-small block">
                      Sent when a race moves, cancels or opens ticket sales.
                    </span>
                  </span>
                </label>
              </div>
              {fieldErrors.frequency ? (
                <p
                  id={frequencyErrorId}
                  role="alert"
                  className="text-destructive text-small font-medium dark:text-red-300"
                >
                  {fieldErrors.frequency}
                </p>
              ) : null}
            </fieldset>

            <div className="space-y-2">
              <label
                htmlFor={consentId}
                className={cn(
                  "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                  fieldErrors.consent
                    ? "border-destructive bg-destructive/5 dark:border-red-400"
                    : "border-border bg-background hover:bg-accent/40"
                )}
              >
                <input
                  id={consentId}
                  name="consent"
                  type="checkbox"
                  value="true"
                  checked={consent}
                  disabled={isPending}
                  onChange={event => {
                    setConsent(event.target.checked)
                    if (clientErrors.consent) {
                      setClientErrors(prev => {
                        const next = { ...prev }
                        delete next.consent
                        return next
                      })
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.consent)}
                  aria-describedby={
                    fieldErrors.consent ? consentErrorId : undefined
                  }
                  className="border-input focus-visible:ring-ring mt-0.5 size-5 shrink-0 rounded accent-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                />
                <span className="text-foreground text-small leading-snug">
                  {NEWSLETTER_FORM_CONSENT_TEXT}
                </span>
              </label>
              {fieldErrors.consent ? (
                <p
                  id={consentErrorId}
                  role="alert"
                  className="text-destructive text-small font-medium dark:text-red-300"
                >
                  {fieldErrors.consent}
                </p>
              ) : null}
            </div>

            <div className="space-y-3">
              <Button
                type="submit"
                disabled={isPending}
                className="min-h-[44px] w-full sm:w-auto"
              >
                {isPending ? (
                  <>
                    <Loader2
                      className="size-4 motion-safe:animate-spin"
                      aria-hidden="true"
                    />
                    Sending confirmation...
                  </>
                ) : (
                  "Get race updates"
                )}
              </Button>
              <p className="text-muted-foreground text-small">
                Double opt-in required. We only use your email for the updates
                you choose. Read our{" "}
                <Link
                  href="/privacy"
                  className="text-foreground hover:text-brand-text underline underline-offset-4"
                >
                  privacy policy
                </Link>
                .
              </p>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
