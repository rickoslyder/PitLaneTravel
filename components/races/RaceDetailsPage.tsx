"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { RaceWithDetails } from "@/types/race"
import { ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RaceHero } from "./hero/RaceHero"
import type { TicketListingState } from "./tickets/ticket-availability"
import type { TicketData } from "./tickets/use-tickets"
import { SelectRaceHistory } from "@/db/schema/race-history-schema"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
import { raceAnalyticsContext } from "@/lib/analytics/race-context"
import { RaceAnalyticsProvider } from "./race-analytics-context"
import { useAnalyticsConsent } from "@/lib/analytics-consent"
import { cn } from "@/lib/utils"
import {
  listenForScrollEnd,
  reduceScrollFlags,
  scrollPositionMessage
} from "@/lib/scroll-signals"
import { ErrorBoundary } from "./error-boundary"
import { ProgressIndicator } from "./progress-indicator"
import { useAnnouncer } from "./use-announcer"
import {
  CoverageBadge,
  coverageBadgeHasPositive
} from "@/components/coverage/coverage-badge"
import { FreshnessNote } from "@/components/coverage/freshness-note"
import type { SettledCoverageSummary } from "@/lib/public-coverage"
import { guideSlugForRace } from "@/lib/race-guide-links"
import { raceHasFinished } from "@/lib/finished-race"
import { formatDayFirstDatesInText } from "@/lib/format-date"
import {
  reviewsTabHasData,
  scheduleTabHasData,
  type RaceScheduleSession
} from "@/components/races/tabs/race-tab-visibility"
import { raceTicketsForRace } from "@/lib/race-tickets-view-model"
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import {
  affiliatePartnerFromUrl,
  affiliatePartnersOnPage
} from "@/lib/ticket-affiliate"
import { nascarWeekendBySlug } from "@/lib/nascar/weekends"
import { nascarShowsCampspot } from "@/lib/campspot-affiliate"
import { officialTicketOffer } from "@/config/official-ticket-sellers"
import { raceInfoParts } from "@/components/races/tabs/RaceInfoTab"
import { published2027SessionTimesNote } from "@/lib/published-2027-session-times"
import { RaceSectionNav } from "@/components/races/guide/race-section-nav"
import { RaceGuideSection } from "@/components/races/guide/race-guide-section"
import { RaceTravelPlan } from "@/components/races/guide/race-travel-plan"
import { whatFansSayForRaceSlug } from "@/content/what-fans-say"
import { OpenOnHash } from "@/components/races/guide/open-on-hash"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { LocalAttractionsList } from "@/components/races/guide/local-attractions-list"
import { stayWindow } from "@/lib/stay-window"
import {
  airportsForCircuit,
  displayAirportTransferTime
} from "@/lib/airport-transfer"
import { RaceExperienceBand } from "@/components/races/guide/race-experience"
import type { RaceExperience } from "@/lib/race-experience"
import {
  RaceWeekendTimeline,
  type OtherRaceOfWeekend
} from "@/components/races/guide/race-weekend-timeline"
import {
  guideNavItems,
  type RaceGuideSectionId
} from "@/components/races/guide/race-guide-sections"
import type { CircuitTravelContent } from "@/lib/circuit-travel-content"
import type { RaceFacts } from "@/lib/race-facts"
import { FinishedRaceNotice } from "@/components/races/finished-race-notice"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import { FanTipsSection } from "@/components/races/fan-tips/fan-tips-section"
import { fanTipsForRace } from "@/content/fan-tips"
import { RaceKeyFacts } from "@/components/races/race-key-facts"
import { CatalogueTicketRows } from "@/components/races/catalogue-ticket-rows"
import type { NascarGuidePart } from "@/components/nascar/nascar-weekend-guide"
import { RaceSeatViews } from "@/components/races/race-seat-views"
import { WhereToSit } from "@/components/races/where-to-sit"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { RaceCrossNote } from "@/components/races/race-cross-note"
import { RaceEssentialsSection } from "@/components/races/companion/race-essentials-section"
import { AbuDhabi2026PostRace } from "@/components/races/abu-dhabi-2026-post-race"
import { ABU_DHABI_2026_RACE_SLUG } from "@/data/races/abu-dhabi-grand-prix-2026-result"

// Create a loading component
function SectionLoadingSpinner() {
  return (
    <div className="flex h-[240px] items-center justify-center">
      <div className="border-primary size-8 rounded-full border-2 border-t-transparent motion-safe:animate-spin" />
    </div>
  )
}

// Lazy load heavy components with proper types
const TicketSection = dynamic(
  () => import("./tickets/TicketSection").then(mod => mod.TicketSection),
  { loading: () => <SectionLoadingSpinner /> }
)
const TravelTab = dynamic(
  () => import("./tabs/TravelTab").then(mod => mod.TravelTab),
  { loading: () => <SectionLoadingSpinner /> }
)
const ReviewSection = dynamic(
  () => import("./reviews/ReviewSection").then(mod => mod.ReviewSection),
  { loading: () => <SectionLoadingSpinner /> }
)
import { INDYCAR_RACE_ANCHOR } from "@/components/indycar/indycar-format"
import {
  INDYCAR_RELATED_GUIDES,
  IndyCarRelatedGuides
} from "@/components/indycar/indycar-related-guides"

// Venue data loads only on 2027 IndyCar race pages.
const IndyCarRaceSummary = dynamic(() =>
  import("@/components/indycar/indycar-race-summary").then(
    mod => mod.IndyCarRaceSummary
  )
)
// Schedule and venue data load only on NASCAR race pages.
const NascarWeekendGuide = dynamic(() =>
  import("@/components/nascar/nascar-weekend-guide").then(
    mod => mod.NascarWeekendGuide
  )
)

interface RaceDetailsPageProps {
  /** The race to display */
  race: RaceWithDetails
  /** The user's existing trip ID for this race, if any */
  existingTripId?: string
  /** The current user's ID */
  userId?: string | null
  /** The race's history data */
  history?: SelectRaceHistory
  /** Safe public coverage summary for this race */
  coverage?: SettledCoverageSummary | null
  /** Server-known ticket or package rows. Unknown stays "listed" so Find tickets is not hidden by a failed lookup. */
  ticketListings?: TicketListingState
  /** Circuit grandstand guide. Omitted when that circuit has no stand notes. */
  grandstandHref?: string | null
  /**
   * The route paints the hero before this panel so the photo is in the first
   * HTML chunk. The panel then omits its own copy.
   */
  showHero?: boolean
  /** Official session times. */
  scheduleSessions?: RaceScheduleSession[]
  /** Published review count. Reviews show in Tips and FAQ only when this is greater than 0. */
  reviewCount?: number
  travelContent?: CircuitTravelContent | null
  hubHasTravel?: boolean
  raceFacts?: RaceFacts | null
  /** Next edition, circuit hub, or series calendar for a finished race. */
  finishedRaceFollowOn?: FinishedRaceFollowOn | null
  /** Ticket rows already loaded on the server. The tickets section does not wait on a client fetch. */
  tickets?: TicketData
  /** This race has an IndyCar venue page: its sections replace the cards. */
  indyCarGuide?: boolean
  /** The venue guide's "Dates" line for the key facts. */
  indyCarKeyFactsDates?: string | null
  /** Slug of the NASCAR weekend this race is: its guide blocks join the sections. */
  nascarWeekendSlug?: string | null
  /** The NASCAR venue guide maps camping or seating areas. */
  nascarSeatAreas?: boolean
  /** The catalogue holds ticket or package rows for this race. */
  hasTicketRows?: boolean
  /** "What it's like", when the race has the content for it. */
  experience?: RaceExperience | null
  /** The other race of the same weekend at this circuit, when there is one. */
  otherRace?: OtherRaceOfWeekend | null
  /**
   * The race weekend essentials, rendered on the server: plugs, weather, money,
   * phone signal, packing and bag policy. Omitted when there is nothing to show.
   */
  companion?: ReactNode
  /** Short factual summary for the top of the At a glance section. */
  summary?: string | null
}

function CancelledNotice({
  what,
  reason
}: {
  what: string
  reason?: string | null
}) {
  return (
    <div className="rg-notice" role="status">
      <p className="font-medium">{what}: this race has been cancelled.</p>
      {reason && (
        <p className="mt-2 text-sm">{formatDayFirstDatesInText(reason)}</p>
      )}
    </div>
  )
}

export function RaceDetailsPage({
  race,
  existingTripId,
  userId,
  history,
  coverage,
  ticketListings = "listed",
  grandstandHref,
  showHero = true,
  scheduleSessions,
  reviewCount = 0,
  tickets,
  travelContent = null,
  hubHasTravel = false,
  raceFacts = null,
  finishedRaceFollowOn,
  indyCarGuide = false,
  indyCarKeyFactsDates = null,
  nascarWeekendSlug = null,
  nascarSeatAreas = false,
  hasTicketRows = false,
  experience = null,
  otherRace = null,
  companion = null,
  summary = null
}: RaceDetailsPageProps) {
  const { announce, announcerRef, Announcer } = useAnnouncer()
  const consent = useAnalyticsConsent()
  const finished = raceHasFinished(race, new Date())
  const cancelled = race.status === "cancelled"
  const guideSlug = guideSlugForRace({
    slug: race.slug,
    circuitName: race.circuit?.name,
    season: race.season,
    seriesSlug: race.series?.slug
  })

  const [showScrollTop, setShowScrollTop] = useState(false)
  const scrollFlagsRef = useRef({ isScrolled: false, showScrollTop: false })

  useEffect(() => {
    const handleScroll = () => {
      const current = scrollFlagsRef.current
      const next = reduceScrollFlags(current, window.scrollY)
      if (!next) return
      scrollFlagsRef.current = next
      if (next.showScrollTop !== current.showScrollTop) {
        setShowScrollTop(next.showScrollTop)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const announcePosition = () => {
      const message = scrollPositionMessage(
        window.scrollY,
        window.innerHeight,
        document.documentElement.scrollHeight
      )
      if (message) announce(message)
    }

    return listenForScrollEnd(window, announcePosition, window)
  }, [announce])

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    announce("Scrolled to top of page")
  }

  useEffect(() => {
    if (consent !== "granted") {
      return
    }
    captureAnalyticsEvent({
      event: "race viewed",
      ...raceAnalyticsContext(race)
    })
    // One event per race page view; the race object is stable for this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consent, race.id])

  const circuitName = race.circuit?.name
  const ticketsClosedNotice = cancelled ? (
    <CancelledNotice
      what="Tickets are not on sale"
      reason={race.cancellation_reason}
    />
  ) : finished ? (
    <FinishedRaceNotice
      raceSlug={race.slug}
      series={race.series}
      followOn={finishedRaceFollowOn}
      className="text-muted-foreground"
    />
  ) : null

  const fanTips = (
    <FanTipsSection
      slug={race.slug}
      season={race.season}
      circuitName={circuitName}
      seriesSlug={race.series?.slug}
    />
  )
  // A NASCAR weekend's blocks sit inside the shared sections.
  const hasCatalogueRows = Boolean(
    tickets?.tickets.length || tickets?.packages.length
  )
  const nascarWeekend = nascarWeekendSlug
    ? nascarWeekendBySlug(nascarWeekendSlug)
    : null
  const campspotOnPage = nascarWeekend
    ? nascarShowsCampspot(nascarWeekend)
    : false
  // One disclosure covers every affiliate partner on the page, so the
  // campsite block names any ticket partners the shared section would have.
  const nascarAffiliatePartners = campspotOnPage
    ? (() => {
        const names = affiliatePartnersOnPage(tickets?.tickets ?? [])
        const checked = officialTicketStatusEntry(race.slug)
        const checkedPartner = checked?.sellerUrl
          ? affiliatePartnerFromUrl(checked.sellerUrl)
          : null
        if (checkedPartner && !names.includes(checkedPartner)) {
          names.push(checkedPartner)
        }
        return names
      })()
    : []
  const nascar = (part: NascarGuidePart) =>
    nascarWeekendSlug ? (
      <NascarWeekendGuide
        weekendSlug={nascarWeekendSlug}
        part={part}
        hasTicketRows={hasCatalogueRows}
        affiliatePartners={nascarAffiliatePartners}
      />
    ) : null
  const keyFacts =
    race.slug === ABU_DHABI_2026_RACE_SLUG ? null : indyCarGuide ? (
      <RaceKeyFacts race={race} embedded dates={indyCarKeyFactsDates} />
    ) : (
      <CatalogueTicketRows.Provider value={hasCatalogueRows}>
        <RaceKeyFacts race={race} variant="glance" />
      </CatalogueTicketRows.Provider>
    )

  // The race information, cut into the blocks each section takes.
  const parts = raceInfoParts({
    race,
    history,
    travelContent,
    hubHasTravel,
    raceFacts
  })
  const hasSessions = scheduleTabHasData(scheduleSessions)
  const attractionsList = (
    <LocalAttractionsList attractions={race.circuit?.local_attractions} />
  )
  const hasReviews = reviewsTabHasData(reviewCount)

  // A lean page has no stand data: it keeps the circuit facts and draws no
  // track map. A page with stand data keeps the drawing.
  const lean = !grandstandHref && !indyCarGuide
  const trackMap = lean ? null : parts.trackMap
  const seatsContent =
    parts.circuitInfo ||
    trackMap ||
    parts.history ||
    grandstandHref ||
    nascarSeatAreas
  const hasFanTips = Boolean(
    fanTipsForRace({
      slug: race.slug,
      season: race.season,
      circuitName,
      seriesSlug: race.series?.slug
    })
  )
  // The block is an element even when the race has no fan reports, so ask the
  // content, not the element: a Tips chip needs something behind it.
  const hasFansSay = Boolean(whatFansSayForRaceSlug(race.slug))
  const tipsContent = hasReviews || hasFanTips || hasFansSay

  const rendered: RaceGuideSectionId[] = ["glance"]
  if (experience) rendered.push("experience")
  rendered.push("tickets")
  if (seatsContent) rendered.push("seats")
  rendered.push("weekend", "travel")
  if (companion) rendered.push("essentials")
  if (tipsContent) rendered.push("tips")
  const nav = guideNavItems(rendered)

  // The red button in the nav, on a desktop: only while tickets can be bought.
  const raceTickets = raceTicketsForRace({
    race,
    rows: tickets?.tickets ?? [],
    checked: officialTicketStatusEntry(race.slug) ?? null,
    storeOffer: officialTicketOffer({
      seriesSlug: race.series?.slug,
      season: race.season
    }),
    finished
  })
  const stay = stayWindow({
    date: race.date,
    weekendStart: race.weekend_start,
    weekendEnd: race.weekend_end,
    monthLong: raceTickets.flags.monthLong
  })
  const firstAirport = airportsForCircuit(race.circuit)[0]
  const planAirport = firstAirport
    ? {
        name: firstAirport.airportCode
          ? `${firstAirport.name} (${firstAirport.airportCode})`
          : firstAirport.name,
        detail: displayAirportTransferTime(race.circuit?.name, {
          transferTime: firstAirport.transferTime,
          airportCode: firstAirport.airportCode
        })
      }
    : null
  const navCta =
    raceTickets.state === "buy_now" && !cancelled
      ? { href: "#tickets", label: "Find tickets" }
      : null

  return (
    <RaceAnalyticsProvider
      value={{
        race_slug: race.slug || undefined,
        series: race.series?.slug || undefined
      }}
    >
      <div
        className={cn(
          "rg-page w-full min-w-0 overflow-x-clip",
          showHero && "min-h-screen"
        )}
        role="region"
        aria-label={`${race.name} details`}
        data-lean={lean ? "" : undefined}
        data-analytics-series={race.series?.slug || undefined}
        data-analytics-race-slug={race.slug || undefined}
      >
        <Announcer ref={announcerRef} />
        <OpenOnHash />
        <ProgressIndicator />

        {showHero ? (
          <RaceHero
            race={race}
            userId={userId}
            existingTripId={existingTripId}
            ticketListings={ticketListings}
            finishedRaceFollowOn={finishedRaceFollowOn}
          />
        ) : null}

        {coverage && coverageBadgeHasPositive(coverage) && (
          <div className="max-w-page px-gutter mx-auto w-full pt-6">
            <div className="space-y-2">
              <CoverageBadge summary={coverage} positiveOnly />
              <FreshnessNote summary={coverage} />
            </div>
          </div>
        )}

        {cancelled && (
          <div className="max-w-page px-gutter mx-auto w-full pt-6">
            <div
              role="status"
              className="border-destructive/30 bg-destructive/10 text-destructive dark:border-destructive dark:bg-destructive dark:text-destructive-foreground rounded-lg border p-4 text-sm"
            >
              <p className="font-semibold">This race has been cancelled.</p>
              <p className="mt-1">
                {race.cancellation_reason
                  ? formatDayFirstDatesInText(race.cancellation_reason)
                  : "This event is not taking place. Check the calendar for the rest of the season."}
              </p>
            </div>
          </div>
        )}

        <RaceCrossNote slug={race.slug} />

        {race.slug === ABU_DHABI_2026_RACE_SLUG ? (
          <AbuDhabi2026PostRace />
        ) : null}

        {indyCarGuide ? (
          <IndyCarRaceSummary
            seriesSlug={race.series?.slug}
            season={race.season}
            circuitHubPath={circuitName ? circuitHubPath(circuitName) : null}
            raceName={race.name}
            raceSlug={race.slug}
            coordinates={{
              latitude: race.circuit?.latitude,
              longitude: race.circuit?.longitude
            }}
            closed={finished || cancelled}
            raceDate={race.date}
            stay={stay}
            navCta={navCta}
            ticketNotice={ticketsClosedNotice}
            ticketRows={
              hasTicketRows && !finished && !cancelled ? (
                <TicketSection race={race} tickets={tickets} embedded />
              ) : null
            }
            seatingLink={
              grandstandHref ? (
                <WhereToSit href={grandstandHref} circuitName={circuitName} />
              ) : null
            }
            fanTips={fanTips}
            sessions={raceFacts?.sessions}
            extraSections={{
              essentials: companion,
              glance: (
                <>
                  {summary ? (
                    <p
                      data-race-summary=""
                      className="max-w-measure mb-6 last:mb-0"
                    >
                      {summary}
                    </p>
                  ) : null}
                  {keyFacts}
                  {guideSlug ? (
                    <p className="pt-4">
                      <Link
                        href={`/guides/${guideSlug}`}
                        className="text-sm font-medium underline underline-offset-4"
                      >
                        Read the guide
                      </Link>
                    </p>
                  ) : null}
                </>
              ),
              seats: parts.history,
              travel: cancelled ? null : (
                <>
                  <RaceTravelPlan
                    window={stay}
                    base={parts.planBase}
                    airport={planAirport}
                  />
                  <TravelTab
                    race={race}
                    stay={stay}
                    showFlights={!finished}
                    flightLink={false}
                  />
                  {attractionsList}
                </>
              ),
              tips: (
                <>
                  {hasReviews ? <ReviewSection raceId={race.id} /> : null}
                  <IndyCarRelatedGuides
                    anchorPrefix={INDYCAR_RACE_ANCHOR}
                    guides={INDYCAR_RELATED_GUIDES.filter(
                      guide =>
                        !guide.slug.includes("first-timer") ||
                        /indianapolis-500/.test(race.slug ?? "")
                    )}
                  />
                  <p>
                    <Link
                      href="/series/indycar"
                      className="text-sm font-medium underline underline-offset-4"
                    >
                      Upcoming IndyCar races
                    </Link>
                  </p>
                </>
              )
            }}
          />
        ) : (
          <>
            <RaceSectionNav items={nav} cta={navCta} />

            <RaceGuideSection id="glance" title="At a glance" first>
              <ErrorBoundary>
                <div className="space-y-8">
                  {summary ? (
                    <p
                      data-race-summary=""
                      className="max-w-measure mb-6 last:mb-0"
                    >
                      {summary}
                    </p>
                  ) : null}
                  {keyFacts}
                  {nascar("glance")}
                  {parts.about}
                  {parts.circuitSummary}
                  {nascar("track")}
                  {parts.guideLinks}
                  {guideSlug ? (
                    <p>
                      <Link
                        href={`/guides/${guideSlug}`}
                        className="text-sm font-medium underline underline-offset-4"
                      >
                        Read the guide
                      </Link>
                    </p>
                  ) : null}
                </div>
              </ErrorBoundary>
            </RaceGuideSection>

            {experience ? <RaceExperienceBand experience={experience} /> : null}

            <RaceGuideSection id="tickets" title="Tickets" tone="stone">
              <ErrorBoundary>
                {ticketsClosedNotice ??
                  (nascarWeekendSlug ? (
                    <div className="space-y-8">
                      <TicketSection
                        race={race}
                        tickets={tickets}
                        hideAffiliateDisclosure={campspotOnPage}
                      />
                      {nascar("tickets")}
                    </div>
                  ) : (
                    <TicketSection race={race} tickets={tickets} />
                  ))}
              </ErrorBoundary>
            </RaceGuideSection>

            {seatsContent ? (
              <RaceGuideSection
                id="seats"
                title={
                  circuitName
                    ? `Where to sit at ${circuitName}`
                    : "Where to sit"
                }
              >
                <ErrorBoundary>
                  <div className="space-y-8">
                    {grandstandHref ? (
                      <div>
                        <WhereToSit
                          href={grandstandHref}
                          circuitName={circuitName}
                        />
                        <RaceSeatViews circuitName={circuitName} />
                      </div>
                    ) : null}
                    {nascar("seats")}
                    {parts.circuitInfo}
                    {trackMap}
                    {parts.history ? (
                      <MoreDisclosure
                        label="circuit history"
                        summary="Show the circuit history"
                        name="circuit-history"
                      >
                        {parts.history}
                      </MoreDisclosure>
                    ) : null}
                    {parts.circuitGuide}
                  </div>
                </ErrorBoundary>
              </RaceGuideSection>
            ) : null}

            <RaceGuideSection id="weekend" title="Race weekend">
              <ErrorBoundary>
                <div className="space-y-8">
                  {nascar("weekend")}
                  <RaceWeekendTimeline
                    sessions={raceFacts?.sessions ?? []}
                    note={raceFacts?.sessions_note ?? null}
                    otherRace={otherRace}
                    weekendStart={race.weekend_start}
                    weekendEnd={race.weekend_end}
                    timeZoneId={race.circuit?.timezone_id}
                    doubleHeader={raceTickets.flags.doubleHeader}
                    circuitName={circuitName}
                  />
                  {/* The NASCAR weekend block above states the same dates. */}
                  {nascarWeekendSlug ? null : parts.weekend}
                  {parts.howItWent ? (
                    <MoreDisclosure
                      label="how the race went"
                      summary="Show how the last race went"
                      name="how-it-went"
                    >
                      {parts.howItWent}
                    </MoreDisclosure>
                  ) : null}
                  {/* A NASCAR weekend states its own start times above, and the
                    weekend block states the session-times note itself when it
                    has a paragraph: the note shows once. */}
                  {!nascarWeekendSlug &&
                  !parts.weekendStatesSessionTimes &&
                  !hasSessions &&
                  !(raceFacts?.sessions?.length ?? 0) ? (
                    <p className="rg-small" data-session-times-note="">
                      {published2027SessionTimesNote(race.slug) ??
                        "Session times aren't published yet. We add them when the organiser does."}
                    </p>
                  ) : null}
                </div>
              </ErrorBoundary>
            </RaceGuideSection>

            <RaceGuideSection
              id="travel"
              title="Getting there and where to stay"
              tone="stone"
            >
              <ErrorBoundary>
                {cancelled ? (
                  <CancelledNotice
                    what="Travel search is unavailable"
                    reason={race.cancellation_reason}
                  />
                ) : (
                  <div className="space-y-8">
                    <RaceTravelPlan
                      window={stay}
                      base={parts.planBase}
                      airport={planAirport}
                    />
                    <TravelTab
                      race={race}
                      stay={stay}
                      showFlights={!finished}
                      fold={lean}
                    />
                    {nascar("travel")}
                    {parts.gettingThere}
                    {parts.whereToStay && lean ? (
                      <MoreDisclosure
                        label="where to stay"
                        summary={
                          parts.whereToStayCount > 0
                            ? `Show where to stay (${parts.whereToStayCount} ${parts.whereToStayCount === 1 ? "area" : "areas"})`
                            : "Show where to stay"
                        }
                        name="where-to-stay"
                      >
                        {parts.whereToStay}
                      </MoreDisclosure>
                    ) : (
                      parts.whereToStay
                    )}
                    {parts.gettingAround ? (
                      <MoreDisclosure
                        label="getting around"
                        summary="Show how to get around on race weekend"
                        name="getting-around"
                      >
                        {parts.gettingAround}
                      </MoreDisclosure>
                    ) : null}
                    {attractionsList}
                  </div>
                )}
              </ErrorBoundary>
            </RaceGuideSection>

            {companion ? (
              <RaceEssentialsSection>
                <ErrorBoundary>{companion}</ErrorBoundary>
              </RaceEssentialsSection>
            ) : null}

            {tipsContent ? (
              <RaceGuideSection id="tips" title="Tips and FAQ">
                <ErrorBoundary>
                  <div className="space-y-8">
                    {fanTips}
                    {hasFansSay ? (
                      <MoreDisclosure
                        label="what fans say"
                        summary="Show what fans say"
                        name="fans-say"
                      >
                        {parts.fansSay}
                      </MoreDisclosure>
                    ) : null}
                    {hasReviews ? <ReviewSection raceId={race.id} /> : null}
                  </div>
                </ErrorBoundary>
              </RaceGuideSection>
            ) : null}
            {nascar("sources")}
            <section
              aria-labelledby="read-next-heading"
              data-race-read-next=""
              className="rg-endnote min-w-0"
            >
              <div className="rg-wrap">
                <h2 id="read-next-heading" className="rg-h3">
                  Read next
                </h2>
                <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  {guideSlug ? (
                    <li>
                      <Link
                        href={`/guides/${guideSlug}`}
                        className="underline underline-offset-4"
                      >
                        Read the guide
                      </Link>
                    </li>
                  ) : null}
                  <li>
                    <Link
                      href="/races"
                      className="underline underline-offset-4"
                    >
                      All races
                    </Link>
                  </li>
                </ul>
              </div>
            </section>
          </>
        )}

        {/* Scroll to top button with improved accessibility */}
        {showScrollTop && (
          <div className="fixed bottom-6 right-6 z-50">
            <Button
              size="icon"
              variant="secondary"
              onClick={handleScrollToTop}
              className="rounded-full shadow-lg transition-shadow hover:shadow-xl"
              aria-label="Scroll to top of page"
              title="Scroll to top"
            >
              <ArrowUp className="size-5" />
            </Button>
          </div>
        )}
      </div>
    </RaceAnalyticsProvider>
  )
}
