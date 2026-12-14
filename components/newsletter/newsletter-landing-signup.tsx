"use client"

import { useId, useMemo, useState } from "react"
import { Check, Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  SERIES_CHIP_LABELS,
  type ChangeTypeTopicKey,
  type CircuitTopicKey,
  type CircuitTopicOption,
  type SeriesTopicKey,
  type TopicKey
} from "@/lib/newsletter/circuit-catalog"
import {
  CHANGE_TYPE_LABELS,
  CHANGE_TYPE_SLUGS,
  SERIES_LABELS,
  SERIES_SLUGS,
  type ChangeTypeSlug,
  type SeriesSlug
} from "@/lib/newsletter/topic-keys"
import { cn } from "@/lib/utils"
import { SignupForm } from "./signup-form"

export interface NewsletterLandingSignupProps {
  circuits: readonly CircuitTopicOption[]
  initialSelected?: readonly TopicKey[]
}

export function NewsletterLandingSignup({
  circuits,
  initialSelected = []
}: NewsletterLandingSignupProps) {
  const searchId = useId()
  const [selectedTopics, setSelectedTopics] = useState<TopicKey[]>([
    ...initialSelected
  ])
  const [circuitQuery, setCircuitQuery] = useState("")
  const [seriesFilter, setSeriesFilter] = useState<SeriesSlug | "all">("all")

  const selectedSet = useMemo(() => new Set(selectedTopics), [selectedTopics])

  const circuitLabels = useMemo(
    () => new Map(circuits.map(circuit => [circuit.slug, circuit.name])),
    [circuits]
  )

  const filteredCircuits = useMemo(() => {
    const query = circuitQuery.trim().toLowerCase()
    return circuits.filter(circuit => {
      if (seriesFilter !== "all" && !circuit.series.includes(seriesFilter)) {
        return false
      }
      if (!query) return true
      if (circuit.name.toLowerCase().includes(query)) return true
      return circuit.series.some(seriesSlug =>
        SERIES_CHIP_LABELS[seriesSlug].toLowerCase().includes(query)
      )
    })
  }, [circuitQuery, circuits, seriesFilter])

  const toggleTopic = (key: TopicKey) => {
    setSelectedTopics(prev =>
      prev.includes(key) ? prev.filter(item => item !== key) : [...prev, key]
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
      <div className="min-w-0 space-y-6">
        <Card className="border-border bg-card">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="space-y-1">
              <h3 className="text-h3 text-foreground font-semibold">
                1. Follow series
              </h3>
              <p className="text-muted-foreground text-small">
                Get confirmed changes for every race in the championships you
                pick.
              </p>
            </div>
            <div
              className="grid gap-2.5 sm:grid-cols-2"
              role="group"
              aria-label="Choose series"
            >
              {SERIES_SLUGS.map(slug => {
                const key: SeriesTopicKey = `series:${slug}`
                const selected = selectedSet.has(key)
                const circuitCount = circuits.filter(circuit =>
                  circuit.series.includes(slug)
                ).length
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTopic(key)}
                    className={cn(
                      "focus-visible:ring-ring flex min-h-[48px] items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                      selected
                        ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                        : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    <span className="min-w-0">
                      <span className="text-small block font-semibold">
                        {SERIES_LABELS[slug]}
                      </span>
                      <span
                        className={cn(
                          "text-small block",
                          selected
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        {circuitCount}{" "}
                        {circuitCount === 1 ? "circuit" : "circuits"}
                      </span>
                    </span>
                    {selected ? (
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="space-y-1">
              <h3 className="text-h3 text-foreground font-semibold">
                2. Follow specific circuits
              </h3>
              <p className="text-muted-foreground text-small">
                Pick a venue to follow every series and race hosted there,
                season after season.
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor={searchId} className="text-small font-medium">
                  Search circuits
                </Label>
                <div className="relative">
                  <Search
                    className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <Input
                    id={searchId}
                    type="search"
                    value={circuitQuery}
                    onChange={event => setCircuitQuery(event.target.value)}
                    placeholder="Filter by circuit name, e.g. Spa, Silverstone, Monza"
                    className="min-h-[44px] pl-9"
                  />
                </div>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter circuits by series"
              >
                <button
                  type="button"
                  aria-pressed={seriesFilter === "all"}
                  onClick={() => setSeriesFilter("all")}
                  className={cn(
                    "focus-visible:ring-ring inline-flex min-h-[44px] items-center rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                    seriesFilter === "all"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  All ({circuits.length})
                </button>
                {SERIES_SLUGS.map(slug => (
                  <button
                    key={slug}
                    type="button"
                    aria-pressed={seriesFilter === slug}
                    onClick={() => setSeriesFilter(slug)}
                    className={cn(
                      "focus-visible:ring-ring inline-flex min-h-[44px] items-center rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                      seriesFilter === slug
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    {SERIES_CHIP_LABELS[slug]}
                  </button>
                ))}
              </div>
            </div>

            {filteredCircuits.length === 0 ? (
              <p className="border-border bg-muted/40 text-muted-foreground text-small rounded-md border p-4">
                No circuits match that filter. Clear the search box or switch
                back to All to see every venue.
              </p>
            ) : (
              <div
                className="border-border grid max-h-80 gap-2 overflow-y-auto rounded-md border p-2.5 sm:grid-cols-2"
                role="group"
                aria-label="Choose circuits"
              >
                {filteredCircuits.map(circuit => {
                  const key: CircuitTopicKey = `circuit:${circuit.slug}`
                  const selected = selectedSet.has(key)
                  const seriesSummary = circuit.series
                    .map(s => SERIES_CHIP_LABELS[s])
                    .join(", ")
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleTopic(key)}
                      className={cn(
                        "focus-visible:ring-ring flex min-h-[48px] items-start justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                        selected
                          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <span className="min-w-0">
                        <span className="text-small block font-medium leading-snug">
                          {circuit.name}
                        </span>
                        {seriesSummary ? (
                          <span
                            className={cn(
                              "text-small block",
                              selected
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground"
                            )}
                          >
                            {seriesSummary}
                          </span>
                        ) : null}
                      </span>
                      {selected ? (
                        <Check
                          className="mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  )
                })}
              </div>
            )}

            <p className="text-muted-foreground text-small">
              Picking both a series and a circuit includes both—for example, all
              Formula 1 races plus every championship visiting Circuit de
              Spa-Francorchamps.
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="space-y-1">
              <h3 className="text-h3 text-foreground font-semibold">
                3. Narrow by change type (optional)
              </h3>
              <p className="text-muted-foreground text-small">
                All seven change types are included by default. Select specific
                types only if you want fewer emails.
              </p>
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter by change type"
            >
              {CHANGE_TYPE_SLUGS.map((slug: ChangeTypeSlug) => {
                const key: ChangeTypeTopicKey = `type:${slug}`
                const selected = selectedSet.has(key)
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTopic(key)}
                    className={cn(
                      "focus-visible:ring-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                      selected
                        ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                        : "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    {selected ? (
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>{CHANGE_TYPE_LABELS[slug]}</span>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="min-w-0 lg:sticky lg:top-24">
        <SignupForm
          heading="Start your updates"
          description="Pick your email cadence and confirm your address by email."
          sourcePath="/newsletter"
          selectedTopics={selectedTopics}
          onSelectedTopicsChange={setSelectedTopics}
          circuitLabels={circuitLabels}
          showSeriesPicker={false}
          headingLevel="h2"
        />
      </div>
    </div>
  )
}
