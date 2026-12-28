/*
<ai_context>
This server page is the marketing homepage.
</ai_context>
*/

import { Suspense } from "react"
import { Metadata } from "next"
import { getCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import { listRaceIdsWithTicketListingsAction } from "@/actions/db/ticket-listing-actions"
import { CircuitsFeature } from "@/components/home/circuits-feature"
import { CompareCta } from "@/components/home/compare-cta"
import { HeroContent, HeroFrame } from "@/components/home/hero"
import { HomeFaq } from "@/components/home/home-faq"
import { SeatFeature } from "@/components/home/seat-feature"
import { StartHere } from "@/components/home/start-here"
import { TrustPanel } from "@/components/home/trust-panel"
import { UpcomingRaces } from "@/components/home/upcoming-races"
import { brand, brandCopy } from "@/config/brand"
import { allowsEmptyCircuitStore } from "@/lib/disposable-ci-database"
import { getHomeCircuits } from "@/lib/home-circuits"
import { HOME_HERO_PRELOADS } from "@/lib/home-hero-image"
import {
  buildHomePageCopy,
  HOME_PAGE_COPY_FALLBACK,
  homePageTitle
} from "@/lib/home-page-copy"
import { buildHomeShelf, homeTicketStatus } from "@/lib/home-race-shelf"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { raceDisplayFont } from "@/lib/race-display-font"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { isActiveRaceStatus, selectNextCountdownRace } from "@/lib/race-status"
import { ticketChip } from "@/lib/race-tile"
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  pageSeo,
  serializeJsonLd
} from "@/lib/site-metadata"
import "@/styles/race-guide.css"
import "@/styles/home.css"

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const availability = await getPackagesAvailability()
  const copy = brandCopy(availability.siteWide)
  const races = requireLoaded(
    "getRacesAction",
    await getRacesAction({ excludeCancelled: true })
  )
  const upcomingRaces = races.filter(race => isActiveRaceStatus(race.status))
  const homeCopy = buildHomePageCopy(upcomingRaces, {
    packagesLive: availability.siteWide,
    seriesKeywords: copy.seriesKeywords
  })
  const homeTitle = `${homePageTitle()} | ${brand.name}`
  const seo = pageSeo("/")

  return {
    title: homeTitle,
    description: homeCopy.seoDescription,
    keywords: homeCopy.seoKeywords.join(", "),
    alternates: seo.alternates,
    openGraph: {
      title: homeTitle,
      description: homeCopy.seoShortDescription,
      type: "website",
      locale: "en_US",
      siteName: brand.name,
      url: seo.openGraph.url,
      images: seo.openGraph.images
    },
    twitter: {
      card: "summary_large_image",
      title: homeTitle,
      description: homeCopy.seoShortDescription
    }
  }
}

function HomeHeroPreload() {
  // ReactDOM.preload() does not emit a tag from this server page.
  // Next hoists these links into <head>.
  return (
    <>
      {HOME_HERO_PRELOADS.map(preload => (
        <link
          key={preload.media}
          rel="preload"
          as="image"
          type="image/avif"
          media={preload.media}
          href={preload.href}
          imageSrcSet={preload.imageSrcSet}
          imageSizes="100vw"
          fetchPriority="high"
        />
      ))}
    </>
  )
}

export default function HomePage() {
  // The photo is in HeroFrame, outside this suspense boundary, so the LCP
  // image is in the first HTML chunk.
  const racesPromise = getRacesAction({
    excludeCancelled: true
  })

  return (
    <>
      <HomeHeroPreload />
      <div className={`rg-page hp-page ${raceDisplayFont.variable}`}>
        <HeroFrame>
          <Suspense
            fallback={
              <HeroContent
                headline={HOME_PAGE_COPY_FALLBACK.headline}
                headingAs="p"
              />
            }
          >
            <HomeHero racesPromise={racesPromise} />
          </Suspense>
        </HeroFrame>
        {/* A screen of space keeps the footer out of view until the sections
            stream in, so it is never painted and then pushed down. */}
        <Suspense
          fallback={<div aria-hidden="true" className="min-h-screen" />}
        >
          <HomeBelow racesPromise={racesPromise} />
        </Suspense>
      </div>
    </>
  )
}

type RacesPromise = ReturnType<typeof getRacesAction>

async function HomeHero({ racesPromise }: { racesPromise: RacesPromise }) {
  const { siteWide } = await getPackagesAvailability()
  const races = requireLoaded("getRacesAction", await racesPromise)
  const upcomingRaces = races.filter(race => isActiveRaceStatus(race.status))
  const homeCopy = buildHomePageCopy(upcomingRaces, { packagesLive: siteWide })
  const next = selectNextCountdownRace(upcomingRaces, new Date())
  let nextRace = null
  if (next) {
    const ticketed = await listRaceIdsWithTicketListingsAction()
    const hasListings = ticketed?.includes(next.id) ?? false
    const status = homeTicketStatus(next, hasListings)
    nextRace = {
      href: `/races/${next.slug || next.id}`,
      name: next.name,
      dateLabel: formatRaceCalendarDate(
        next.date,
        undefined,
        next.circuit?.timezone_id
      ),
      // Never a date without a status.
      statusLabel:
        status?.chipLabel ??
        ticketChip({
          slug: next.slug,
          listingState: hasListings ? "listed" : "empty"
        })?.label ??
        "Tickets not listed yet",
      tone: status?.tone ?? null
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            buildOrganizationJsonLd(homeCopy.seoDescription)
          )
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildWebSiteJsonLd(homeCopy.seoDescription))
        }}
      />
      <HeroContent headline={homeCopy.headline} nextRace={nextRace} />
    </>
  )
}

async function HomeBelow({ racesPromise }: { racesPromise: RacesPromise }) {
  const { siteWide } = await getPackagesAvailability()
  const races = requireLoaded("getRacesAction", await racesPromise)
  const upcomingRaces = races.filter(race => isActiveRaceStatus(race.status))
  const [ticketed, storedCircuits, circuitsWithGrandstands] = await Promise.all(
    [
      listRaceIdsWithTicketListingsAction(),
      getCircuitsAction(),
      getCircuitsWithGrandstandsAction()
    ]
  )
  const now = new Date()

  return (
    <>
      {upcomingRaces.length > 0 ? (
        <UpcomingRaces shelf={buildHomeShelf(upcomingRaces, ticketed)} />
      ) : null}
      <SeatFeature races={upcomingRaces} now={now} />
      <CircuitsFeature
        circuits={getHomeCircuits(upcomingRaces, now, storedCircuits, {
          withGrandstands: requireLoaded(
            "getCircuitsWithGrandstandsAction",
            circuitsWithGrandstands
          ),
          allowEmptyStore: allowsEmptyCircuitStore()
        })}
      />
      <section
        id="start"
        className="hp-section hp-stone"
        aria-labelledby="start-title"
      >
        <div className="rg-wrap">
          <StartHere />
          <TrustPanel packagesLive={siteWide} />
          <HomeFaq packagesLive={siteWide} />
        </div>
      </section>
      <CompareCta />
    </>
  )
}
