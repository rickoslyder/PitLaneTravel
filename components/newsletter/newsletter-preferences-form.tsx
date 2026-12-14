"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircle, Check, CheckCircle2, Search, X } from "lucide-react"
import {
  CHANGE_TYPE_OPTIONS,
  PREFERENCES_CONSENT_STATEMENT,
  SERIES_OPTIONS,
  buildPreferencesSummary,
  combineTopicKeys,
  filterCircuitOptions,
  humanizeCircuitKey,
  splitTopicKeys,
  type CircuitOption
} from "@/lib/newsletter/preferences-summary"
import {
  CHANGE_TYPE_SLUGS,
  type ChangeTypeSlug,
  type SeriesSlug
} from "@/lib/newsletter/topic-keys"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { PageIntro } from "@/components/design/page-intro"
import {
  saveNewsletterPreferencesAction,
  unsubscribeFromPreferencesAction,
  type SavePreferencesActionInput,
  type SavePreferencesActionResult,
  type UnsubscribeActionResult
} from "@/app/n/preferences/[token]/actions"

export interface NewsletterPreferencesFormProps {
  token: string
  maskedEmail: string
  initialFrequencyInstant: boolean
  initialFrequencyWeekly: boolean
  initialTopicKeys: readonly string[]
  circuits: readonly CircuitOption[]
  onSave?: (
    input: SavePreferencesActionInput
  ) => Promise<SavePreferencesActionResult>
  onUnsubscribe?: (token: string) => Promise<UnsubscribeActionResult>
}

export function NewsletterPreferencesForm({
  token,
  maskedEmail,
  initialFrequencyInstant,
  initialFrequencyWeekly,
  initialTopicKeys,
  circuits,
  onSave = saveNewsletterPreferencesAction,
  onUnsubscribe = unsubscribeFromPreferencesAction
}: NewsletterPreferencesFormProps) {
  const initialSplit = React.useMemo(
    () => splitTopicKeys(initialTopicKeys),
    [initialTopicKeys]
  )

  const [frequencyWeekly, setFrequencyWeekly] = React.useState(
    initialFrequencyWeekly
  )
  const [frequencyInstant, setFrequencyInstant] = React.useState(
    initialFrequencyInstant
  )
  const [selectedSeries, setSelectedSeries] = React.useState<SeriesSlug[]>(
    initialSplit.seriesSlugs
  )
  const [selectedCircuitKeys, setSelectedCircuitKeys] = React.useState<
    string[]
  >(initialSplit.circuitKeys)
  const [selectedChangeTypes, setSelectedChangeTypes] = React.useState<
    ChangeTypeSlug[]
  >(initialSplit.changeTypeSlugs)
  const [circuitQuery, setCircuitQuery] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)
  const [statusMessage, setStatusMessage] = React.useState<{
    kind: "success" | "error"
    text: string
  } | null>(null)
  const [showUnsubscribeConfirm, setShowUnsubscribeConfirm] =
    React.useState(false)
  const [isUnsubscribing, setIsUnsubscribing] = React.useState(false)
  const [unsubscribed, setUnsubscribed] = React.useState(false)
  const editVersionRef = React.useRef(0)

  const circuitByKey = React.useMemo(
    () => new Map(circuits.map(circuit => [circuit.key, circuit])),
    [circuits]
  )

  const filteredCircuits = React.useMemo(
    () => filterCircuitOptions(circuits, circuitQuery),
    [circuits, circuitQuery]
  )

  const selectedCircuitLabels = React.useMemo(
    () =>
      selectedCircuitKeys.map(
        key => circuitByKey.get(key)?.label ?? humanizeCircuitKey(key)
      ),
    [selectedCircuitKeys, circuitByKey]
  )

  const summary = React.useMemo(
    () =>
      buildPreferencesSummary({
        frequencyInstant,
        frequencyWeekly,
        seriesSlugs: selectedSeries,
        circuitLabels: selectedCircuitLabels,
        changeTypeSlugs: selectedChangeTypes
      }),
    [
      frequencyInstant,
      frequencyWeekly,
      selectedSeries,
      selectedCircuitLabels,
      selectedChangeTypes
    ]
  )

  const hasFrequency = frequencyWeekly || frequencyInstant
  const hasChangeType = selectedChangeTypes.length > 0
  const isBusy = isSaving || isUnsubscribing
  const canSave = hasFrequency && hasChangeType && !isBusy
  const allChangeTypesSelected =
    selectedChangeTypes.length === CHANGE_TYPE_SLUGS.length

  function markEdited() {
    editVersionRef.current += 1
    setStatusMessage(null)
  }

  function toggleSeries(slug: SeriesSlug) {
    markEdited()
    setSelectedSeries(prev =>
      prev.includes(slug) ? prev.filter(item => item !== slug) : [...prev, slug]
    )
  }

  function toggleCircuit(key: string) {
    markEdited()
    setSelectedCircuitKeys(prev =>
      prev.includes(key)
        ? prev.filter(item => item !== key)
        : [...prev, key].sort()
    )
  }

  function toggleChangeType(slug: ChangeTypeSlug) {
    markEdited()
    setSelectedChangeTypes(prev =>
      prev.includes(slug) ? prev.filter(item => item !== slug) : [...prev, slug]
    )
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!hasFrequency) {
      setStatusMessage({
        kind: "error",
        text: "Choose at least one email frequency, or use the unsubscribe link below."
      })
      return
    }

    if (!hasChangeType) {
      setStatusMessage({
        kind: "error",
        text: "Select at least one update type, or use the unsubscribe link below."
      })
      return
    }

    const submitVersion = editVersionRef.current
    setIsSaving(true)
    setStatusMessage(null)

    try {
      const topicKeys = combineTopicKeys({
        seriesSlugs: selectedSeries,
        circuitKeys: selectedCircuitKeys,
        changeTypeSlugs: selectedChangeTypes
      })

      const result = await onSave({
        token,
        frequencyInstant,
        frequencyWeekly,
        topicKeys,
        allChangeTypes: allChangeTypesSelected
      })

      if (!result.ok) {
        setStatusMessage({
          kind: "error",
          text: result.error
        })
        return
      }

      if (editVersionRef.current === submitVersion) {
        const restored = splitTopicKeys(result.topicKeys)
        setFrequencyInstant(result.frequencyInstant)
        setFrequencyWeekly(result.frequencyWeekly)
        setSelectedSeries(restored.seriesSlugs)
        setSelectedCircuitKeys(restored.circuitKeys)
        setSelectedChangeTypes(restored.changeTypeSlugs)
        setStatusMessage({
          kind: "success",
          text: "Preferences saved."
        })
      } else {
        setStatusMessage({
          kind: "success",
          text: "Earlier preferences were saved. Save again to keep your latest changes."
        })
      }
    } catch {
      setStatusMessage({
        kind: "error",
        text: "We could not save your preferences right now. Please try again."
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleConfirmUnsubscribe() {
    setIsUnsubscribing(true)
    setStatusMessage(null)
    try {
      const result = await onUnsubscribe(token)
      if (!result.ok) {
        setStatusMessage({
          kind: "error",
          text: result.error
        })
        return
      }
      setUnsubscribed(true)
    } catch {
      setStatusMessage({
        kind: "error",
        text: "We could not process your unsubscribe request right now. Please try again."
      })
    } finally {
      setIsUnsubscribing(false)
    }
  }

  if (unsubscribed) {
    return (
      <div className="max-w-reading mx-auto w-full">
        <PageIntro
          eyebrow="Newsletter preferences"
          title="You're unsubscribed"
        />
        <Card>
          <CardContent className="space-y-4 pt-6">
            <p className="text-body text-foreground">
              You will no longer receive newsletter emails from PitLane Travel.
            </p>
            {maskedEmail ? (
              <p className="text-small text-muted-foreground">
                Address updated: {maskedEmail}
              </p>
            ) : null}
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

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full min-w-0">
      <PageIntro
        eyebrow="Newsletter preferences"
        title="Manage your updates"
        lede="Choose how often you hear from PitLane Travel and which series, circuits and update types you follow."
      >
        {maskedEmail ? (
          <p className="text-muted-foreground text-small pt-1">
            Updating preferences for{" "}
            <span className="text-foreground font-medium">{maskedEmail}</span>
          </p>
        ) : null}
      </PageIntro>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <fieldset
          disabled={isBusy}
          className="m-0 min-w-0 space-y-6 border-0 p-0 disabled:opacity-75"
        >
          <section aria-labelledby="frequency-heading">
            <Card>
              <CardHeader className="space-y-1.5">
                <h2
                  id="frequency-heading"
                  className="text-h3 text-foreground font-semibold"
                >
                  How often we email you
                </h2>
                <p className="text-small text-muted-foreground">
                  Choose one or both options.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label
                    htmlFor="nl-frequency-weekly"
                    className={cn(
                      "focus-within:ring-ring flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors focus-within:ring-2 focus-within:ring-offset-2",
                      frequencyWeekly
                        ? "border-primary bg-muted/60"
                        : "border-border bg-background hover:bg-muted/40"
                    )}
                  >
                    <input
                      id="nl-frequency-weekly"
                      name="frequencyWeekly"
                      type="checkbox"
                      checked={frequencyWeekly}
                      onChange={event => {
                        markEdited()
                        setFrequencyWeekly(event.target.checked)
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                        frequencyWeekly
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background"
                      )}
                    >
                      {frequencyWeekly ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="text-body text-foreground block font-medium">
                        Weekly digest
                      </span>
                      <span className="text-small text-muted-foreground block">
                        Sent every Thursday with confirmed changes across your
                        topics.
                      </span>
                    </span>
                  </label>

                  <label
                    htmlFor="nl-frequency-instant"
                    className={cn(
                      "focus-within:ring-ring flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors focus-within:ring-2 focus-within:ring-offset-2",
                      frequencyInstant
                        ? "border-primary bg-muted/60"
                        : "border-border bg-background hover:bg-muted/40"
                    )}
                  >
                    <input
                      id="nl-frequency-instant"
                      name="frequencyInstant"
                      type="checkbox"
                      checked={frequencyInstant}
                      onChange={event => {
                        markEdited()
                        setFrequencyInstant(event.target.checked)
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                        frequencyInstant
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background"
                      )}
                    >
                      {frequencyInstant ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="text-body text-foreground block font-medium">
                        Instant alerts
                      </span>
                      <span className="text-small text-muted-foreground block">
                        Sent straight away when a confirmed date move,
                        cancellation or ticket change matches your topics.
                      </span>
                    </span>
                  </label>
                </div>

                {!hasFrequency ? (
                  <p
                    role="alert"
                    className="text-small text-destructive dark:text-red-300"
                  >
                    Choose at least one email frequency, or use the unsubscribe
                    link below.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="series-heading">
            <Card>
              <CardHeader className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="series-heading"
                    className="text-h3 text-foreground font-semibold"
                  >
                    Series you follow
                  </h2>
                  {selectedSeries.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        markEdited()
                        setSelectedSeries([])
                      }}
                      className="text-muted-foreground hover:text-foreground text-small inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      Clear series
                    </button>
                  ) : null}
                </div>
                <p className="text-small text-muted-foreground">
                  Pick any series below, add specific circuits underneath, or
                  leave both blank to follow everything. WEC is the FIA World
                  Endurance Championship.
                </p>
              </CardHeader>
              <CardContent>
                <div
                  role="group"
                  aria-labelledby="series-heading"
                  className="flex flex-wrap gap-2.5"
                >
                  {SERIES_OPTIONS.map(option => {
                    const isSelected = selectedSeries.includes(option.slug)
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleSeries(option.slug)}
                        className={cn(
                          "ring-offset-background focus-visible:ring-ring text-small inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                            : "border-input bg-background text-foreground hover:bg-muted"
                        )}
                      >
                        {isSelected ? (
                          <Check
                            className="size-4 shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>{option.chipLabel}</span>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="circuits-heading">
            <Card>
              <CardHeader className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="circuits-heading"
                    className="text-h3 text-foreground font-semibold"
                  >
                    Circuits you follow
                  </h2>
                  {selectedCircuitKeys.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        markEdited()
                        setSelectedCircuitKeys([])
                      }}
                      className="text-muted-foreground hover:text-foreground text-small inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      Clear circuits
                    </button>
                  ) : null}
                </div>
                <p className="text-small text-muted-foreground">
                  Choosing a circuit covers every series and race held at that
                  venue.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedCircuitKeys.length > 0 ? (
                  <div
                    aria-label="Selected circuits"
                    className="flex flex-wrap gap-2"
                  >
                    {selectedCircuitKeys.map(key => {
                      const label =
                        circuitByKey.get(key)?.label ?? humanizeCircuitKey(key)
                      return (
                        <span
                          key={key}
                          className="border-primary bg-primary text-primary-foreground text-small inline-flex max-w-full items-center gap-1 rounded-full border py-0 pl-3.5 pr-0.5 font-medium"
                        >
                          <span className="min-w-0 break-words py-2">
                            {label}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleCircuit(key)}
                            aria-label={`Remove ${label}`}
                            className="focus-visible:ring-ring inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-black/15 focus-visible:outline-none focus-visible:ring-2"
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </span>
                      )
                    })}
                  </div>
                ) : null}

                <div className="space-y-2">
                  <label
                    htmlFor="newsletter-circuit-search"
                    className="text-small text-foreground block font-medium"
                  >
                    Search circuits
                  </label>
                  <div className="relative">
                    <Search
                      className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <Input
                      id="newsletter-circuit-search"
                      type="search"
                      value={circuitQuery}
                      onChange={event => setCircuitQuery(event.target.value)}
                      placeholder="Search by circuit, city, country or series"
                      className="min-h-11 pl-9 pr-12"
                    />
                    {circuitQuery ? (
                      <button
                        type="button"
                        onClick={() => setCircuitQuery("")}
                        aria-label="Clear circuit search"
                        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute right-0 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                  <p
                    aria-live="polite"
                    className="text-small text-muted-foreground"
                  >
                    {circuitQuery.trim()
                      ? `Showing ${filteredCircuits.length} of ${circuits.length} circuits`
                      : `Showing ${circuits.length} circuits`}
                  </p>
                </div>

                {filteredCircuits.length > 0 ? (
                  <div
                    role="group"
                    aria-label="Circuit choices"
                    className="bg-background divide-border max-h-72 divide-y overflow-y-auto rounded-md border"
                  >
                    {filteredCircuits.map(circuit => {
                      const isSelected = selectedCircuitKeys.includes(
                        circuit.key
                      )
                      const meta = [
                        circuit.place,
                        circuit.seriesLabels.join(", ")
                      ]
                        .filter(Boolean)
                        .join(" · ")
                      return (
                        <button
                          key={circuit.key}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => toggleCircuit(circuit.key)}
                          className={cn(
                            "focus-visible:ring-ring flex min-h-11 w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset",
                            isSelected
                              ? "bg-muted/80 text-foreground"
                              : "hover:bg-muted/40 text-foreground"
                          )}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="text-small sm:text-body block break-words font-medium">
                              {circuit.label}
                            </span>
                            {meta ? (
                              <span className="text-small text-muted-foreground block break-words">
                                {meta}
                              </span>
                            ) : null}
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-input bg-background"
                            )}
                          >
                            {isSelected ? (
                              <Check className="size-3.5" aria-hidden="true" />
                            ) : null}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="bg-muted/40 rounded-md border p-4 text-center">
                    <p className="text-small text-muted-foreground">
                      No circuits match &ldquo;{circuitQuery.trim()}&rdquo;.
                    </p>
                    {circuitQuery ? (
                      <button
                        type="button"
                        onClick={() => setCircuitQuery("")}
                        className="text-foreground text-small mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                      >
                        Clear search
                      </button>
                    ) : null}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="change-types-heading">
            <Card>
              <CardHeader className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="change-types-heading"
                    className="text-h3 text-foreground font-semibold"
                  >
                    Types of updates
                  </h2>
                  {!allChangeTypesSelected ? (
                    <button
                      type="button"
                      onClick={() => {
                        markEdited()
                        setSelectedChangeTypes([...CHANGE_TYPE_SLUGS])
                      }}
                      className="text-muted-foreground hover:text-foreground text-small inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      Select all
                    </button>
                  ) : null}
                </div>
                <p className="text-small text-muted-foreground">
                  All seven update types are included by default. Deselect any
                  you don&apos;t want.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div
                  role="group"
                  aria-labelledby="change-types-heading"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {CHANGE_TYPE_OPTIONS.map(option => {
                    const isSelected = selectedChangeTypes.includes(option.slug)
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleChangeType(option.slug)}
                        className={cn(
                          "ring-offset-background focus-visible:ring-ring flex min-h-11 items-start gap-3 rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                            : "border-border bg-background text-foreground hover:bg-muted/70"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                            isSelected
                              ? "border-primary-foreground/40 bg-primary-foreground text-primary"
                              : "border-input bg-background"
                          )}
                        >
                          {isSelected ? (
                            <Check className="size-3.5" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="text-small block break-words font-semibold">
                            {option.label}
                          </span>
                          <span
                            className={cn(
                              "text-small block break-words",
                              isSelected
                                ? "text-primary-foreground/85"
                                : "text-muted-foreground"
                            )}
                          >
                            {option.description}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                {!hasChangeType ? (
                  <p
                    role="alert"
                    className="text-small text-destructive dark:text-red-300"
                  >
                    Select at least one update type, or use the unsubscribe link
                    below.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </section>
        </fieldset>

        <aside
          aria-labelledby="summary-heading"
          className="min-w-0 lg:sticky lg:top-24"
        >
          <Card>
            <CardHeader className="space-y-1">
              <h2
                id="summary-heading"
                className="text-h3 text-foreground font-semibold"
              >
                What you&apos;ll receive
              </h2>
            </CardHeader>
            <CardContent className="space-y-5">
              <div
                data-testid="preferences-summary"
                aria-live="polite"
                className="bg-muted/60 space-y-2 rounded-md border p-4"
              >
                <p className="text-body text-foreground font-medium">
                  {summary.scopeLine}
                </p>
                <p className="text-small text-muted-foreground">
                  {summary.changeTypesLine} {summary.frequencyLine}
                </p>
              </div>

              <p className="text-small text-muted-foreground">
                {PREFERENCES_CONSENT_STATEMENT}
              </p>

              <Button
                type="submit"
                disabled={!canSave}
                className="min-h-11 w-full"
              >
                {isSaving ? "Saving preferences..." : "Save preferences"}
              </Button>

              {statusMessage ? (
                <div
                  role={statusMessage.kind === "error" ? "alert" : "status"}
                  className={cn(
                    "text-small flex items-start gap-2 rounded-md border p-3",
                    statusMessage.kind === "success"
                      ? "border-success/40 bg-success/10 text-foreground"
                      : "border-destructive bg-destructive text-destructive-foreground"
                  )}
                >
                  {statusMessage.kind === "success" ? (
                    <CheckCircle2
                      className="text-success mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 flex-1 break-words">
                    {statusMessage.text}
                  </span>
                </div>
              ) : null}

              <Separator />

              <div className="space-y-3">
                <p className="text-small text-muted-foreground">
                  Want to stop all newsletter emails?
                </p>
                {!showUnsubscribeConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowUnsubscribeConfirm(true)}
                    className="text-muted-foreground hover:text-foreground text-small inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                  >
                    Unsubscribe from all PitLane Travel emails
                  </button>
                ) : (
                  <div className="bg-muted/40 space-y-3 rounded-md border p-3.5">
                    <p className="text-small text-foreground">
                      You&apos;ll stop receiving both instant alerts and the
                      weekly digest.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isUnsubscribing}
                        onClick={handleConfirmUnsubscribe}
                        className="min-h-11"
                      >
                        {isUnsubscribing
                          ? "Unsubscribing..."
                          : "Yes, unsubscribe"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUnsubscribing}
                        onClick={() => setShowUnsubscribeConfirm(false)}
                        className="min-h-11"
                      >
                        Keep my updates
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </form>
  )
}
