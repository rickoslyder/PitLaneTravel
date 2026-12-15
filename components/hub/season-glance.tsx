import type { SeriesSeason } from "@/data/series-season-facts"
import { checkedLabel } from "@/lib/series-season"
import { cn } from "@/lib/utils"

/** What a series publishes about its 2027 season, with source and date. */
export function SourceLine({
  season,
  className
}: {
  season: Pick<SeriesSeason, "sources" | "checkedOn">
  className?: string
}) {
  return (
    <p className={cn("text-muted-foreground text-small", className)}>
      Source:{" "}
      {season.sources.map((source, index) => (
        <span key={source.url}>
          {index > 0 ? ", " : null}
          <a
            href={source.url}
            className="underline underline-offset-2"
            rel="noopener noreferrer"
            target="_blank"
          >
            {source.name}
          </a>
        </span>
      ))}
      ,{" "}
      <time dateTime={season.checkedOn}>{checkedLabel(season.checkedOn)}</time>.
    </p>
  )
}

export function SeasonGlance({
  season,
  heading = "2027 season at a glance",
  className
}: {
  season: SeriesSeason
  heading?: string
  className?: string
}) {
  return (
    <section
      aria-label={heading}
      className={cn(
        "bg-card space-y-4 rounded-xl border p-5 sm:p-6",
        className
      )}
    >
      <h2 className="text-foreground text-lg font-semibold">{heading}</h2>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {season.facts.map(fact => (
          <div key={fact.label} className="min-w-0">
            <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
              {fact.label}
            </dt>
            <dd className="text-foreground mt-0.5 font-semibold">
              {fact.value}
            </dd>
            {fact.note ? (
              <dd className="text-muted-foreground text-small mt-0.5">
                {fact.note}
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
      <SourceLine season={season} />
    </section>
  )
}
