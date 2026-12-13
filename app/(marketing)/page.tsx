/*
<ai_context>
This server page is the marketing homepage.
</ai_context>
*/

import { Suspense } from "react"
import { HeroFrame } from "@/components/landing/hero-frame"
import {
  HeroCountdown,
  HeroCountdownFallback,
  HeroSection,
  HeroStats
} from "@/components/landing/hero"
import {
  buildHomePageCopy,
  selectFeaturedCircuitRaces
} from "@/lib/home-page-copy"
import { circuitHistoryHref } from "@/lib/circuit-history-link"
import { getRacesAction } from "@/actions/db/races-actions"
import { getRaceIdsWithHistoryAction } from "@/actions/db/race-history-actions"
import { isActiveRaceStatus } from "@/lib/race-status"
import { getPublicCoverageSummariesAction } from "@/actions/db/public-coverage-actions"
import { coverageByRaceId } from "@/lib/public-coverage"
import nextDynamic from "next/dynamic"
import CircuitExplorerSkeleton from "@/components/skeletons/circuit-explorer-skeleton"
import { Metadata } from "next"
import { brand, brandCopy } from "@/config/brand"
import { getPackagesAvailability } from "@/lib/packages-availability"
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  pageSeo,
  serializeJsonLd
} from "@/lib/site-metadata"
import { buildHeroCountdownSeed } from "@/lib/countdown"
import {
  HOME_HERO_MOBILE_AVIF_HREF,
  HOME_HERO_MOBILE_AVIF_PRELOAD
} from "@/lib/home-hero-image"

export const dynamic = "force-dynamic"

const UpcomingRaces = nextDynamic(() =>
  import("@/components/landing/upcoming-races").then(mod => mod.UpcomingRaces)
)
const WhyChooseFeaturesSection = nextDynamic(
  () => import("@/components/WhyChooseFeaturesSection")
)
const FeaturesSection = nextDynamic(() =>
  import("@/components/landing/features").then(mod => mod.FeaturesSection)
)
const FaqSection = nextDynamic(() => import("@/components/FaqSection"))
const CtaSection = nextDynamic(() => import("@/components/CtaSection"))
const DynamicCircuitExplorer = nextDynamic(
  () => import("@/components/CircuitExplorer"),
  {
    loading: () => <CircuitExplorerSkeleton />
  }
)

export async function generateMetadata(): Promise<Metadata> {
  const availability = await getPackagesAvailability()
  const copy = brandCopy(availability.siteWide)
  const { data: races } = await getRacesAction({ excludeCancelled: true })
  const upcomingRaces = (races ?? []).filter(race =>
    isActiveRaceStatus(race.status)
  )
  const homeCopy = buildHomePageCopy(upcomingRaces, {
    packagesLive: availability.siteWide,
    asOf: new Date(),
    seriesKeywords: copy.seriesKeywords
  })
  const homeTitle = `${copy.homeTitleTerms} | ${brand.name}`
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
  // Next hoists this link into <head>.
  return (
    <link
      rel="preload"
      href={HOME_HERO_MOBILE_AVIF_HREF}
      as={HOME_HERO_MOBILE_AVIF_PRELOAD.as}
      type={HOME_HERO_MOBILE_AVIF_PRELOAD.type}
      media={HOME_HERO_MOBILE_AVIF_PRELOAD.media}
      fetchPriority={HOME_HERO_MOBILE_AVIF_PRELOAD.fetchPriority}
    />
  )
}

export default function HomePage() {
  // The photo is in HeroFrame, outside this suspense boundary, so the LCP
  // image is in the first HTML chunk. Package copy streams into the overlay.
  const racesPromise = getRacesAction({
    excludeCancelled: true
  })

  return (
    <>
      <HomeHeroPreload />
      <div className="pb-20">
        <HeroFrame>
          <Suspense
            fallback={
              <HeroSection packagesLive={false} headingAs="p">
                <HeroCountdownFallback />
              </HeroSection>
            }
          >
            <HomeHero racesPromise={racesPromise} />
          </Suspense>
        </HeroFrame>
        <Suspense fallback={<HeroStats />}>
          <HomeHeroStats racesPromise={racesPromise} />
        </Suspense>
        <Suspense fallback={null}>
          <HomeBelow racesPromise={racesPromise} />
        </Suspense>
      </div>
    </>
  )
}

async function HomeHero({
  racesPromise
}: {
  racesPromise: ReturnType<typeof getRacesAction>
}) {
  const { siteWide } = await getPackagesAvailability()
  const { data: races } = await racesPromise
  const upcomingRaces = (races ?? []).filter(race =>
    isActiveRaceStatus(race.status)
  )
  const homeCopy = buildHomePageCopy(upcomingRaces, {
    packagesLive: siteWide,
    asOf: new Date()
  })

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
      <HeroSection packagesLive={siteWide} homeCopy={homeCopy}>
        <Suspense fallback={<HeroCountdownFallback />}>
          <HomeCountdown racesPromise={racesPromise} />
        </Suspense>
      </HeroSection>
    </>
  )
}

async function HomeHeroStats({
  racesPromise
}: {
  racesPromise: ReturnType<typeof getRacesAction>
}) {
  const { siteWide } = await getPackagesAvailability()
  const { data: races } = await racesPromise
  const upcomingRaces = (races ?? []).filter(race =>
    isActiveRaceStatus(race.status)
  )
  return (
    <HeroStats
      homeCopy={buildHomePageCopy(upcomingRaces, {
        packagesLive: siteWide,
        asOf: new Date()
      })}
    />
  )
}

async function HomeCountdown({
  racesPromise
}: {
  racesPromise: ReturnType<typeof getRacesAction>
}) {
  const { data: races } = await racesPromise
  const upcomingRaces = (races ?? []).filter(race =>
    isActiveRaceStatus(race.status)
  )
  const countdown = buildHeroCountdownSeed(upcomingRaces, new Date())
  if (!countdown) return null
  return <HeroCountdown countdown={countdown} />
}

async function HomeBelow({
  racesPromise
}: {
  racesPromise: ReturnType<typeof getRacesAction>
}) {
  const { siteWide } = await getPackagesAvailability()
  const { data: races } = await racesPromise
  const upcomingRaces = (races ?? []).filter(race =>
    isActiveRaceStatus(race.status)
  )
  const homeCopy = buildHomePageCopy(upcomingRaces, {
    packagesLive: siteWide,
    asOf: new Date()
  })
  const featuredRaces = selectFeaturedCircuitRaces(upcomingRaces)
  const historyIdsResult = await getRaceIdsWithHistoryAction()
  const historyRaceIds = new Set(
    historyIdsResult.isSuccess ? historyIdsResult.data : []
  )
  const asOf = new Date()
  const historyHrefByRaceId = Object.fromEntries(
    featuredRaces
      .map(race => {
        const href = circuitHistoryHref(
          races ?? [],
          { id: race.circuit?.id ?? race.circuit_id, name: race.circuit?.name },
          historyRaceIds,
          asOf
        )
        return href ? [race.id, href] : null
      })
      .filter((entry): entry is [string, string] => entry != null)
  )
  const coverageResult = await getPublicCoverageSummariesAction(
    upcomingRaces.map(race => race.id)
  )
  const coverageMap = coverageResult.isSuccess
    ? coverageByRaceId(coverageResult.data)
    : {}

  return (
    <>
      <UpcomingRaces
        races={upcomingRaces || []}
        coverageByRaceId={coverageMap}
        intro={homeCopy.upcomingIntro}
      />
      <WhyChooseFeaturesSection
        packagesLive={siteWide}
        calendarCard={{
          title: homeCopy.whyChooseTitle,
          description: homeCopy.whyChooseDescription
        }}
      />
      <DynamicCircuitExplorer
        races={featuredRaces}
        historyHrefByRaceId={historyHrefByRaceId}
      />
      <FeaturesSection
        packagesLive={siteWide}
        calendarDescription={homeCopy.calendarStat}
      />
      <FaqSection
        packagesLive={siteWide}
        championshipsAnswer={homeCopy.championshipsAnswer}
      />
      <CtaSection intro={homeCopy.ctaIntro} />
    </>
  )
}
