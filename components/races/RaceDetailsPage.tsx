"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { RaceWithDetails } from "@/types/race"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Flag,
  Plane,
  Star,
  Ticket,
  CalendarDays,
  Calendar,
  ArrowUp
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { ChevronDown, LucideIcon } from "lucide-react"
import { RaceHero } from "./hero/RaceHero"
import type { TicketListingState } from "./tickets/ticket-availability"
import type { TicketData } from "./tickets/use-tickets"
import { SelectRaceHistory } from "@/db/schema/race-history-schema"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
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
import type { PublicCoverageSummary } from "@/lib/public-coverage"
import { guideSlugForRace } from "@/lib/race-guide-links"
import { raceHasFinished } from "@/lib/finished-race"
import { formatDayFirstDatesInText } from "@/lib/format-date"
import {
  clearPendingRaceTab,
  RACE_TAB_EVENT,
  takePendingRaceTab
} from "@/lib/race-tab-event"
import {
  isRaceTabVisible,
  replaceRaceTabQuery,
  resolveRaceTab,
  type RaceScheduleSession
} from "@/components/races/tabs/race-tab-visibility"
import { raceInfoTabHasData } from "@/components/races/tabs/RaceInfoTab"
import { RaceSessionTable } from "@/components/races/tabs/RaceSessionTable"
import type { CircuitTravelContent } from "@/lib/circuit-travel-content"
import type { RaceFacts } from "@/lib/race-facts"
import { FinishedRaceNotice } from "@/components/races/finished-race-notice"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import { FanTipsSection } from "@/components/races/fan-tips/fan-tips-section"
import { RaceKeyFacts } from "@/components/races/race-key-facts"
import { CircuitAtAGlance } from "@/components/races/circuit-at-a-glance"
import { circuitFactsForRace } from "@/lib/circuit-facts"
import { RaceSeatViews } from "@/components/races/race-seat-views"
import { WhereToSit } from "@/components/races/where-to-sit"
import { VENUE_TICKETS_ANCHOR } from "@/components/races/hero/race-venue-hero"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { RaceCrossNote } from "@/components/races/race-cross-note"
import { AbuDhabi2026PostRace } from "@/components/races/abu-dhabi-2026-post-race"
import { ABU_DHABI_2026_RACE_SLUG } from "@/data/races/abu-dhabi-grand-prix-2026-result"

// Create a loading component
function TabLoadingSpinner() {
  return (
    <div className="flex h-[500px] items-center justify-center">
      <div className="border-primary size-8 rounded-full border-2 border-t-transparent motion-safe:animate-spin" />
    </div>
  )
}

// Lazy load heavy components with proper types
const RaceInfoTab = dynamic(
  () => import("./tabs/RaceInfoTab").then(mod => mod.RaceInfoTab),
  { loading: () => <TabLoadingSpinner /> }
)
const TicketSection = dynamic(
  () => import("./tickets/TicketSection").then(mod => mod.TicketSection),
  { loading: () => <TabLoadingSpinner /> }
)
const TravelTab = dynamic(
  () => import("./tabs/TravelTab").then(mod => mod.TravelTab),
  { loading: () => <TabLoadingSpinner /> }
)
const WeatherAndSchedule = dynamic(
  () =>
    import("./weather-schedule/WeatherAndSchedule").then(
      mod => mod.WeatherAndSchedule
    ),
  { loading: () => <TabLoadingSpinner /> }
)
const ReviewSection = dynamic(
  () => import("./reviews/ReviewSection").then(mod => mod.ReviewSection),
  { loading: () => <TabLoadingSpinner /> }
)
// Venue data loads only on 2027 IndyCar race pages.
const IndyCarRaceSummary = dynamic(() =>
  import("@/components/indycar/indycar-race-summary").then(
    mod => mod.IndyCarRaceSummary
  )
)
const RaceItinerary = dynamic(
  () => import("./RaceItinerary").then(mod => mod.RaceItinerary),
  { loading: () => <TabLoadingSpinner /> }
)

interface RaceDetailsPageProps {
  /** The race to display */
  race: RaceWithDetails
  /** Tab from the request URL, so a direct `?tab=` link paints that panel. */
  initialTab?: string
  /** The user's existing trip ID for this race, if any */
  existingTripId?: string
  /** The current user's ID */
  userId?: string | null
  /** The race's history data */
  history?: SelectRaceHistory
  /** Safe public coverage summary for this race */
  coverage?: PublicCoverageSummary | null
  /** Server-known ticket or package rows. Unknown stays "listed" so Find tickets is not hidden by a failed lookup. */
  ticketListings?: TicketListingState
  /** Circuit grandstand guide. Omitted when that circuit has no stand notes. */
  grandstandHref?: string | null
  /**
   * The route paints the hero before this panel so the photo is in the first
   * HTML chunk. The panel then omits its own copy.
   */
  showHero?: boolean
  /** Official session times. The Schedule tab is hidden without at least one. */
  scheduleSessions?: RaceScheduleSession[]
  /** Published review count. The Reviews tab is hidden unless this is greater than 0. */
  reviewCount?: number
  travelContent?: CircuitTravelContent | null
  hubHasTravel?: boolean
  raceFacts?: RaceFacts | null
  /** Next edition, circuit hub, or series calendar for a finished race. */
  finishedRaceFollowOn?: FinishedRaceFollowOn | null
  /** Ticket rows already loaded on the server. The tickets tab does not wait on a client fetch. */
  tickets?: TicketData
  /** This race has an IndyCar venue page: its sections replace the cards. */
  indyCarGuide?: boolean
  /** The venue guide's "Dates" line for the key facts. */
  indyCarKeyFactsDates?: string | null
  /** The catalogue holds ticket or package rows for this race. */
  hasTicketRows?: boolean
  /**
   * The hero has no photograph of this circuit, so the page opens with the
   * circuit's facts card instead.
   */
  leadWithCircuitGlance?: boolean
}

interface TabOption {
  value: string
  label: string
  icon: LucideIcon
}

// Move tab options to a constant
const TAB_OPTIONS: TabOption[] = [
  { value: "info", label: "Information", icon: Flag },
  { value: "tickets", label: "Tickets", icon: Ticket },
  { value: "travel", label: "Travel", icon: Plane },
  { value: "schedule", label: "Schedule", icon: CalendarDays },
  { value: "reviews", label: "Reviews", icon: Star },
  { value: "itinerary", label: "Itinerary", icon: Calendar }
]

function CancelledTabNotice({
  what,
  reason
}: {
  what: string
  reason?: string | null
}) {
  return (
    <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
      <p className="font-medium">{what} — this race has been cancelled.</p>
      {reason && (
        <p className="mt-2 text-sm">{formatDayFirstDatesInText(reason)}</p>
      )}
    </div>
  )
}

export function RaceDetailsPage({
  race,
  initialTab,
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
  hasTicketRows = false,
  leadWithCircuitGlance = false
}: RaceDetailsPageProps) {
  const { announce, announcerRef, Announcer } = useAnnouncer()
  const consent = useAnalyticsConsent()
  const finished = raceHasFinished(race, new Date())
  const guideSlug = guideSlugForRace({
    slug: race.slug,
    circuitName: race.circuit?.name,
    season: race.season,
    seriesSlug: race.series?.slug
  })
  const infoHasData = raceInfoTabHasData(race, history, {
    travelContent,
    hubHasTravel,
    raceFacts
  })
  const tabVisibility = {
    scheduleSessions,
    itineraryItems: race.circuit?.local_attractions,
    reviewCount,
    infoHasData
  }
  // A venue page shows tickets as a section of the page, not as a tab.
  const onPage = (tab: string | null | undefined) =>
    indyCarGuide && tab === "tickets"
  const shownTab = (requested: string | null | undefined) => {
    const tab = resolveRaceTab(
      onPage(requested) ? undefined : requested,
      tabVisibility
    )
    return onPage(tab) ? "travel" : tab
  }
  const showTicketsSection = () =>
    requestAnimationFrame(() =>
      document.getElementById(VENUE_TICKETS_ANCHOR)?.scrollIntoView()
    )
  const visibleTabs = useMemo(
    () =>
      TAB_OPTIONS.filter(
        tab => !onPage(tab.value) && isRaceTabVisible(tab.value, tabVisibility)
      ),
    // tabVisibility fields are listed so the memo stays explicit.
    [
      scheduleSessions,
      race.circuit?.local_attractions,
      reviewCount,
      infoHasData
    ]
  )
  const tabsRegionRef = useRef<HTMLDivElement>(null)
  const tabBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = tabBarRef.current
    const region = tabsRegionRef.current
    if (!bar || !region) return
    const headerHeight = () => {
      const raw = getComputedStyle(document.documentElement)
        .getPropertyValue("--site-header-height")
        .trim()
      if (raw.endsWith("rem")) {
        return (
          parseFloat(raw) *
          parseFloat(getComputedStyle(document.documentElement).fontSize)
        )
      }
      if (raw.endsWith("px")) return parseFloat(raw)
      return 64
    }
    const publish = () => {
      const box = bar.getBoundingClientRect()
      region.style.setProperty(
        "--race-tab-bar-height",
        `${Math.ceil(box.height)}px`
      )
      // When the tab bar is pushed off its sticky top at the end of a
      // short page, hide itinerary chrome so it cannot show through the
      // translucent header.
      region.dataset.stuck = box.top + 0.5 >= headerHeight() ? "true" : "false"
    }
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(bar)
    window.addEventListener("scroll", publish, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", publish)
    }
  }, [visibleTabs])

  const [activeTab, setActiveTab] = useState(() => shownTab(initialTab))
  const [isScrolled, setIsScrolled] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const scrollFlagsRef = useRef({ isScrolled: false, showScrollTop: false })

  useEffect(() => {
    const handleScroll = () => {
      const current = scrollFlagsRef.current
      const next = reduceScrollFlags(current, window.scrollY)
      if (!next) return
      scrollFlagsRef.current = next
      if (next.isScrolled !== current.isScrolled) setIsScrolled(next.isScrolled)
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

  // Get active tab option
  const activeTabOption = TAB_OPTIONS.find(tab => tab.value === activeTab)

  const handleTabChange = (value: string) => {
    if (onPage(value)) {
      showTicketsSection()
      return
    }
    const newTab = visibleTabs.find(tab => tab.value === value)
    if (newTab && value !== activeTab) {
      setActiveTab(value)
      // history.replaceState only: a Next soft navigation can insert a second
      // canonical link when generateMetadata runs again.
      replaceRaceTabQuery(value)
      // Announce tab change to screen readers
      announce(`Switched to ${newTab.label} tab`)

      // Calculate offset for fixed headers (breadcrumb + sticky nav)
      const HEADER_OFFSET = 120 // 56px (breadcrumb) + 64px (sticky nav)

      // Scroll to content accounting for fixed headers
      const content = document.getElementById("tab-content")
      if (content) {
        const contentTop = content.getBoundingClientRect().top + window.scrollY
        window.scrollTo({
          top: contentTop - HEADER_OFFSET,
          behavior: "smooth"
        })
      }
    }
  }

  const handleTabChangeRef = useRef(handleTabChange)
  handleTabChangeRef.current = handleTabChange

  useEffect(() => {
    const input = {
      scheduleSessions,
      itineraryItems: race.circuit?.local_attractions,
      reviewCount,
      infoHasData
    }
    const known = (value: string | null | undefined): value is string =>
      Boolean(value && isRaceTabVisible(value, input))
    const explicit = new URLSearchParams(window.location.search).get("tab")
    if (onPage(explicit)) {
      clearPendingRaceTab()
      showTicketsSection()
    } else if (explicit) {
      // A ?tab= link wins over a tab remembered from this or another race.
      // A hidden or unknown tab falls back to the overview, without a soft
      // navigation that could insert a second canonical.
      clearPendingRaceTab()
      if (known(explicit)) {
        if (explicit !== activeTab) setActiveTab(explicit)
      } else {
        const fallback = shownTab(undefined)
        if (activeTab !== fallback) setActiveTab(fallback)
        replaceRaceTabQuery(fallback)
      }
    } else {
      const pending = takePendingRaceTab(window.location.pathname)
      if (onPage(pending)) {
        showTicketsSection()
      } else if (known(pending) && pending !== activeTab) {
        handleTabChangeRef.current(pending)
      }
    }
    const onTab = (event: Event) => {
      const tab = (event as CustomEvent<string>).detail
      if (typeof tab === "string") handleTabChangeRef.current(tab)
    }
    window.addEventListener(RACE_TAB_EVENT, onTab)
    return () => window.removeEventListener(RACE_TAB_EVENT, onTab)
  }, [])

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    announce("Scrolled to top of page")
  }

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const currentIndex = visibleTabs.findIndex(tab => tab.value === activeTab)

      if (e.target instanceof HTMLElement && e.target.tagName === "INPUT") {
        return // Don't handle if user is typing in an input
      }

      switch (e.key) {
        case "ArrowLeft":
          if (currentIndex > 0) {
            handleTabChange(visibleTabs[currentIndex - 1].value)
          }
          break
        case "ArrowRight":
          if (currentIndex < visibleTabs.length - 1) {
            handleTabChange(visibleTabs[currentIndex + 1].value)
          }
          break
        case "Home":
          if (e.ctrlKey || e.metaKey) {
            handleScrollToTop()
          }
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeTab, visibleTabs])

  useEffect(() => {
    if (consent !== "granted") {
      return
    }
    captureAnalyticsEvent({ event: "race viewed" })
  }, [consent])

  // Handle swipe gestures
  const handleSwipe = (event: TouchEvent, startX: number) => {
    const SWIPE_THRESHOLD = 50
    const deltaX = event.changedTouches[0].clientX - startX

    if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
      const currentIndex = visibleTabs.findIndex(tab => tab.value === activeTab)
      if (deltaX > 0 && currentIndex > 0) {
        // Swipe right - go to previous tab
        handleTabChange(visibleTabs[currentIndex - 1].value)
      } else if (deltaX < 0 && currentIndex < visibleTabs.length - 1) {
        // Swipe left - go to next tab
        handleTabChange(visibleTabs[currentIndex + 1].value)
      }
    }
  }

  useEffect(() => {
    let startX = 0
    const content = document.getElementById("tab-content")

    const handleTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX
    }

    const handleTouchEnd = (e: TouchEvent) => {
      handleSwipe(e, startX)
    }

    if (content) {
      content.addEventListener("touchstart", handleTouchStart as any)
      content.addEventListener("touchend", handleTouchEnd as any)

      return () => {
        content.removeEventListener("touchstart", handleTouchStart as any)
        content.removeEventListener("touchend", handleTouchEnd as any)
      }
    }
  }, [activeTab]) // Re-attach listeners when active tab changes

  return (
    <div
      className={cn(
        "w-full min-w-0 overflow-x-clip",
        showHero && "min-h-screen"
      )}
      role="region"
      aria-label={`${race.name} details`}
    >
      <Announcer ref={announcerRef} />
      <ProgressIndicator />

      {showHero ? (
        <RaceHero
          race={race}
          userId={userId}
          existingTripId={existingTripId}
          onTabChange={handleTabChange}
          ticketListings={ticketListings}
          finishedRaceFollowOn={finishedRaceFollowOn}
        />
      ) : null}

      {leadWithCircuitGlance && race.circuit ? (
        <CircuitAtAGlance
          className="pt-8"
          circuitName={race.circuit.name}
          location={race.circuit.location}
          hubPath={race.circuit_hub_path}
          facts={circuitFactsForRace(race, {
            hasPublishedLength: raceFacts?.circuit.length_km != null
          })}
          photo={null}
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

      {guideSlug && (
        <div className="max-w-page px-gutter mx-auto w-full pt-6">
          <Link
            href={`/guides/${guideSlug}`}
            className="text-sm font-medium underline underline-offset-4"
          >
            Read the guide
          </Link>
        </div>
      )}

      {grandstandHref && !indyCarGuide ? (
        <div className="max-w-page px-gutter mx-auto w-full pt-6">
          <WhereToSit href={grandstandHref} circuitName={race.circuit?.name} />
          <RaceSeatViews circuitName={race.circuit?.name} />
        </div>
      ) : null}

      {race.status === "cancelled" && (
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
      ) : indyCarGuide ? null : (
        <RaceKeyFacts race={race} />
      )}

      {indyCarGuide ? (
        <div className="pt-4">
          <IndyCarRaceSummary
            seriesSlug={race.series?.slug}
            season={race.season}
            circuitHubPath={
              race.circuit?.name ? circuitHubPath(race.circuit.name) : null
            }
            raceName={race.name}
            raceSlug={race.slug}
            coordinates={{
              latitude: race.circuit?.latitude,
              longitude: race.circuit?.longitude
            }}
            closed={finished || race.status === "cancelled"}
            keyFacts={
              <RaceKeyFacts race={race} embedded dates={indyCarKeyFactsDates} />
            }
            ticketNotice={
              race.status === "cancelled" ? (
                <CancelledTabNotice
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
            }
            ticketRows={
              hasTicketRows && !finished && race.status !== "cancelled" ? (
                <TicketSection race={race} tickets={tickets} embedded />
              ) : null
            }
            seatingLink={
              grandstandHref ? (
                <WhereToSit
                  href={grandstandHref}
                  circuitName={race.circuit?.name}
                />
              ) : null
            }
            fanTips={
              <FanTipsSection
                slug={race.slug}
                season={race.season}
                circuitName={race.circuit?.name}
                seriesSlug={race.series?.slug}
              />
            }
            sessions={raceFacts?.sessions}
          />
        </div>
      ) : (
        <FanTipsSection
          slug={race.slug}
          season={race.season}
          circuitName={race.circuit?.name}
          seriesSlug={race.series?.slug}
        />
      )}

      <div
        ref={tabsRegionRef}
        data-stuck="true"
        className="group/tabs max-w-page px-gutter mx-auto w-full py-8 sm:py-12"
      >
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="min-w-0 space-y-6 sm:space-y-8"
        >
          <div
            ref={tabBarRef}
            className="sticky top-[var(--site-header-height)] z-40 min-w-0"
          >
            <div
              className={cn(
                "bg-background/95 supports-[backdrop-filter]:bg-background/60 -mx-gutter border-b backdrop-blur-md transition-shadow duration-200",
                isScrolled && "shadow-md"
              )}
              role="navigation"
              aria-label="Race details navigation"
            >
              <div className="max-w-page px-gutter mx-auto w-full min-w-0 py-1.5 sm:py-2">
                {/* Mobile Dropdown */}
                <div className="w-full sm:hidden">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between"
                        aria-label={`Current tab: ${activeTabOption?.label}`}
                      >
                        <span className="flex items-center gap-2">
                          {activeTabOption && (
                            <activeTabOption.icon className="size-4" />
                          )}
                          {activeTabOption?.label}
                        </span>
                        <ChevronDown className="size-4 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-[--radix-dropdown-menu-trigger-width]"
                      align="end"
                    >
                      {visibleTabs.map((tab: TabOption) => (
                        <DropdownMenuItem
                          key={tab.value}
                          onClick={() => handleTabChange(tab.value)}
                          className="flex items-center gap-2"
                        >
                          <tab.icon className="size-4" />
                          {tab.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Desktop Tabs */}
                <TabsList
                  className="hidden w-full min-w-0 flex-nowrap overflow-x-auto sm:flex"
                  aria-label="Race details tabs"
                >
                  {visibleTabs.map((tab: TabOption) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="min-w-max flex-1"
                    >
                      <tab.icon className="mr-2 size-4" />
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
            </div>
          </div>

          <div
            id="tab-content"
            className="relative min-w-0 touch-pan-y"
            style={
              activeTab !== "info" || infoHasData
                ? {
                    minHeight:
                      "max(500px, calc(100dvh - var(--site-header-height) - var(--race-tab-bar-height, 3.5rem)))"
                  }
                : undefined
            }
            role="tabpanel"
            aria-label={`${activeTabOption?.label} content`}
          >
            <ErrorBoundary>
              {activeTab === "info" && (
                <TabsContent value="info" className="mt-4">
                  <RaceInfoTab
                    race={race}
                    history={history}
                    travelContent={travelContent}
                    hubHasTravel={hubHasTravel}
                    raceFacts={raceFacts}
                  />
                </TabsContent>
              )}
              {activeTab === "tickets" && (
                <TabsContent value="tickets" className="mt-4">
                  {race.status === "cancelled" ? (
                    <CancelledTabNotice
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
                  ) : (
                    <TicketSection race={race} tickets={tickets} />
                  )}
                </TabsContent>
              )}
              {activeTab === "travel" && (
                <TabsContent value="travel" className="mt-4">
                  {race.status === "cancelled" ? (
                    <CancelledTabNotice
                      what="Travel search is unavailable"
                      reason={race.cancellation_reason}
                    />
                  ) : (
                    <TravelTab race={race} />
                  )}
                </TabsContent>
              )}
              {activeTab === "schedule" && (
                <TabsContent value="schedule" className="mt-4">
                  <div className="space-y-6">
                    <RaceSessionTable sessions={raceFacts?.sessions ?? []} />
                    <WeatherAndSchedule
                      race={race}
                      showGenericSchedule={false}
                    />
                  </div>
                </TabsContent>
              )}
              {activeTab === "reviews" && (
                <TabsContent value="reviews" className="mt-4">
                  <ReviewSection raceId={race.id} />
                </TabsContent>
              )}
              {activeTab === "itinerary" && (
                <TabsContent value="itinerary" className="mt-4">
                  <RaceItinerary race={race} />
                </TabsContent>
              )}
            </ErrorBoundary>
          </div>
        </Tabs>
      </div>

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
  )
}
