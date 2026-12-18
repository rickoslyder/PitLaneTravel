import Link from "next/link"
import { HubPhotoFigure } from "@/components/hub/hub-photo"
import { SourceLine } from "@/components/hub/season-glance"
import { ToolCard } from "@/components/hub/tool-card"
import { SERIES } from "@/config/series"
import { seriesSeason } from "@/data/series-season-facts"
import { hubPhoto } from "@/lib/hub-photos"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import { TICKET_LABEL_MEANINGS } from "@/lib/site-faq"

/** The five series, each with the venue photograph and 2027 season size. */
export function AboutSeriesStrip() {
  const series = [...SERIES].sort((a, b) => a.sortOrder - b.sortOrder)
  return (
    <section aria-labelledby="about-series" className="mb-16 space-y-6">
      <div className="max-w-reading space-y-2">
        <h2 id="about-series" className="text-3xl font-bold">
          The series we cover
        </h2>
        <p className="text-muted-foreground">
          Five championships, with each one&apos;s 2027 season taken from its
          own calendar. Open a series to see its venues, dates and guides.
        </p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {series.map(entry => {
          const season = seriesSeason(entry.slug)
          const feature = season?.venues[0]
          const photo = feature ? hubPhoto(feature.circuitSlug) : null
          return (
            <li key={entry.slug}>
              <ToolCard
                href={`/series/${entry.slug}`}
                title={entry.name}
                description={entry.seasonLabel}
                detail={
                  season
                    ? [
                        `${season.count} ${season.countNoun} in ${season.season}`
                      ]
                    : undefined
                }
                photo={
                  photo && feature ? { ...photo, venue: feature.venue } : null
                }
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const RACE_PAGE_CARDS = [
  {
    title: "Dates and venue",
    body: "The weekend dates and the circuit, taken from the series' own calendar."
  },
  {
    title: "Ticket status",
    body: "Who sells the tickets, whether they are on sale, and the date that status was checked."
  },
  {
    title: "Seats",
    body: "Grandstand guides that show what each stand looks onto, where we have them."
  },
  {
    title: "Getting there",
    body: "The nearest airports, how to reach the circuit and where to stay."
  }
] as const

/** How ticket statuses, source dates and photograph credits work. */
export function AboutHowItWorks() {
  const sampleSeasons = SERIES.flatMap(entry => {
    const season = seriesSeason(entry.slug)
    return season ? [{ entry, season }] : []
  })
  const sampleVenues = [
    ["circuit-de-spa-francorchamps", "Spa-Francorchamps"],
    ["suzuka-international-racing-course", "Suzuka"],
    ["circuit-of-the-americas", "Circuit of The Americas"]
  ] as const
  const samples = sampleVenues.flatMap(([slug, venue]) => {
    const photo = hubPhoto(slug)
    return photo ? [{ ...photo, venue }] : []
  })

  return (
    <>
      <section aria-labelledby="about-race-page" className="mb-16 space-y-6">
        <h2 id="about-race-page" className="text-3xl font-bold">
          What a race page tells you
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RACE_PAGE_CARDS.map(card => (
            <li key={card.title} className="bg-card rounded-xl border p-5">
              <h3 className="text-foreground text-lg font-semibold">
                {card.title}
              </h3>
              <p className="text-muted-foreground mt-1 text-sm">{card.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-status" className="mb-16 space-y-6">
        <div className="max-w-reading space-y-2">
          <h2 id="about-status" className="text-3xl font-bold">
            How ticket status and check dates work
          </h2>
          <p className="text-muted-foreground">
            A ticket status is what the official seller&apos;s own page showed,
            written with the date it was checked. Sellers can change a status at
            any time, so the seller&apos;s page is the one that counts when you
            buy.
          </p>
        </div>
        <dl className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TICKET_LABEL_MEANINGS.map(item => (
            <div key={item.label} className="bg-card rounded-xl border p-4">
              <dt className="text-foreground font-semibold">{item.label}</dt>
              <dd className="text-muted-foreground mt-1 text-sm">
                {item.meaning}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground text-sm">
          See the{" "}
          <Link
            href="/guides/f1-2027-ticket-on-sale-dates"
            className="text-foreground underline"
          >
            F1 2027 on-sale dates
          </Link>{" "}
          for the status of each race and the seller behind it.
        </p>
      </section>

      <section aria-labelledby="about-sources" className="mb-16 space-y-6">
        <div className="max-w-reading space-y-2">
          <h2 id="about-sources" className="text-3xl font-bold">
            Where the facts come from
          </h2>
          <p className="text-muted-foreground">
            Dates, ticket status, prices and track details come from the
            official series, the circuit or the ticket seller, and the page says
            where and when it looked. These are the calendar pages behind the
            2027 season figures on the series pages.
          </p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sampleSeasons.map(({ entry, season }) => (
            <li key={entry.slug} className="bg-card rounded-xl border p-4">
              <h3 className="text-foreground flex items-center gap-2 font-semibold">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.accentColor }}
                />
                {entry.name}
              </h3>
              <p className="text-foreground mt-1 text-sm">
                {season.count} {season.countNoun} in {season.season}
              </p>
              <SourceLine season={season} className="mt-2" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-photos" className="mb-16 space-y-6">
        <div className="max-w-reading space-y-2">
          <h2 id="about-photos" className="text-3xl font-bold">
            How photographs are credited
          </h2>
          <p className="text-muted-foreground">
            Every photograph shows the venue it is captioned with, and only
            where its file page shows a licence that allows reuse. The credit
            under each picture names the photographer and the licence, and links
            to the file page. {IMAGE_CREDIT_PHOTOS.length} photographs are
            listed on the{" "}
            <Link href="/image-credits" className="text-foreground underline">
              image credits page
            </Link>
            . Where a venue has no credited photograph, its page shows a map.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {samples.map(photo => (
            <HubPhotoFigure
              key={photo.circuitSlug}
              photo={photo}
              sizes="(min-width: 768px) 33vw, 100vw"
              caption={photo.venue}
            />
          ))}
        </div>
      </section>
    </>
  )
}
