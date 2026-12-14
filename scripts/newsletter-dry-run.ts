import { mkdirSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import {
  DEFAULT_POSTAL_ADDRESS_PLACEHOLDER,
  formatDigestDate,
  renderWeeklyDigest
} from "@/components/emails/newsletter-weekly-digest"
import type {
  SelectNlItem,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import {
  computeVariantHash,
  selectSubscriberItemSlice,
  toWeeklyDigestItem,
  type NewsletterBatchClient,
  type ResolvedSendItem
} from "@/lib/newsletter/digest-model"
import {
  EMAIL_UTM_MEDIUM,
  EMAIL_UTM_SOURCE,
  isNewsletterTokenUrl,
  isPitLaneTravelUrl
} from "@/lib/newsletter/email-links"
import type { RaceRow } from "@/lib/newsletter/gates/g5-database-match"
import {
  GATE_FOOTER,
  POSTAL_ADDRESS_PLACEHOLDER
} from "@/lib/newsletter/gates/g6-footer"
import { GATE_KILL_SWITCH } from "@/lib/newsletter/gates/g8-kill-switch"
import type { FetchLike, GateResultRecord } from "@/lib/newsletter/gates/types"
import {
  scanForLeaks,
  scanNewsletter,
  type LeakFinding
} from "@/lib/newsletter/leak-scan"
import {
  buildListUnsubscribeHeaders,
  LIST_UNSUBSCRIBE_MAILTO,
  LIST_UNSUBSCRIBE_POST_VALUE,
  type ListUnsubscribeHeaders
} from "@/lib/newsletter/list-unsubscribe"
import {
  createInMemoryRunWeeklyIssueStore,
  defaultBuildRecipientLinks,
  runWeeklyIssue
} from "@/lib/newsletter/run-weekly-issue"
import {
  FORBIDDEN_PUBLIC_COPY,
  NEWSLETTER_LEAK_PATTERNS
} from "@/lib/public-content-hygiene"
import { SITE_ORIGIN } from "@/lib/site-metadata"

export const DRY_RUN_THURSDAYS = [
  "2026-12-17",
  "2026-12-24",
  "2026-12-31"
] as const

export const DEFAULT_DRY_RUN_OUT_DIR = path.join(
  os.tmpdir(),
  "newsletter-dry-runs"
)

const TRACKING_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term"
] as const

const DAY_FIRST_DATE_RE =
  /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/i
const NUMERIC_DATE_RE = /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/
const PIXEL_URL_RE = /(?:pixel|beacon|open-track|track-open|1x1)/i
const FORBIDDEN_UUID_RE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

export interface DryRunSubscriberFixture {
  subscriber: SelectNlSubscriber
  topicKeys: string[]
}

export interface DryRunItemFixture {
  item: SelectNlItem
  sourceText: string
  secondarySourceText?: string
  livePageJsonLd: Record<string, unknown>
  race?: RaceRow
}

export interface DryRunWeekFixture {
  runNumber: number
  dateIso: (typeof DRY_RUN_THURSDAYS)[number]
  sendDate: Date
  items: DryRunItemFixture[]
}

export interface DryRunCheckOutcome {
  name: string
  passed: boolean
  detail: string
}

export interface DryRunRunSummary {
  runNumber: number
  dateIso: string
  issueKey: string
  issueId: string | null
  status: string
  itemCount: number
  counterBefore: number
  counterAfter: number
  transportCalls: number
  eligibleSubscribers: number
  totalSubscribers: number
  distinctVariants: number
  expectedDryRunGateFailures: GateResultRecord[]
  unexpectedGateFailures: GateResultRecord[]
  checks: Record<string, DryRunCheckOutcome>
  allPassed: boolean
  outputDir: string
}

export interface DryRunHarnessSummary {
  generatedAt: string
  outputDir: string
  totalRuns: number
  finalDryRunsRemaining: number
  totalTransportCalls: number
  overallPassed: boolean
  runs: DryRunRunSummary[]
}

export interface RunDryRunHarnessOptions {
  outDir?: string
  env?: Record<string, string | undefined>
}

export function assertSafeDryRunEnvironment(
  env: Record<string, string | undefined> = process.env
): void {
  const blocked: string[] = []
  if (typeof env.DATABASE_URL === "string" && env.DATABASE_URL.trim() !== "") {
    blocked.push("DATABASE_URL")
  }
  if (
    typeof env.RESEND_API_KEY === "string" &&
    env.RESEND_API_KEY.trim() !== ""
  ) {
    blocked.push("RESEND_API_KEY")
  }
  if (blocked.length > 0) {
    throw new Error(
      `Refusing to start dry-run harness while ${blocked.join(" and ")} ${blocked.length === 1 ? "is" : "are"} set in the environment. Unset them before running.`
    )
  }
}

export function parseDryRunCliArgs(argv: readonly string[]): {
  outDir: string
} {
  let outDir = DEFAULT_DRY_RUN_OUT_DIR
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === "--out") {
      const next = argv[i + 1]
      if (!next || next.startsWith("--")) {
        throw new Error("Missing directory path after --out")
      }
      outDir = path.resolve(next)
      i += 1
    } else if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length).trim()
      if (!value) {
        throw new Error("Missing directory path in --out=")
      }
      outDir = path.resolve(value)
    }
  }
  return { outDir }
}

export function buildDryRunSettings(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  const created = new Date("2026-12-01T10:00:00.000Z")
  return {
    id: 1,
    sendingEnabled: false,
    dryRunIssuesRemaining: 3,
    dailySendCap: 10000,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: DEFAULT_POSTAL_ADDRESS_PLACEHOLDER,
    senderName: "PitLane Travel",
    senderAddress: "updates@notifications.pitlanetravel.com",
    createdAt: created,
    updatedAt: created,
    ...overrides
  }
}

export function buildDryRunSubscribers(): DryRunSubscriberFixture[] {
  const created = new Date("2026-12-01T12:00:00.000Z")
  const confirmed = new Date("2026-12-02T12:00:00.000Z")
  const unsubscribed = new Date("2026-12-05T12:00:00.000Z")

  const make = (
    index: number,
    email: string,
    status: SelectNlSubscriber["status"],
    opts: {
      frequencyWeekly: boolean
      frequencyInstant: boolean
      topicKeys: string[]
      countryHint?: string
    }
  ): DryRunSubscriberFixture => ({
    subscriber: {
      id: `dryrun-sub-${String(index).padStart(2, "0")}`,
      email,
      userId: null,
      status,
      confirmedAt: status === "pending" ? null : confirmed,
      unsubscribedAt: status === "unsubscribed" ? unsubscribed : null,
      frequencyInstant: opts.frequencyInstant,
      frequencyWeekly: opts.frequencyWeekly,
      frequencyMonthly: false,
      canaryBucket: (index * 7) % 100,
      countryHint: opts.countryHint ?? "US",
      createdAt: created,
      updatedAt: created
    },
    topicKeys: opts.topicKeys
  })

  return [
    make(1, "all-updates@example.test", "active", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: [],
      countryHint: "US"
    }),
    make(2, "f1-follower@example.test", "active", {
      frequencyWeekly: true,
      frequencyInstant: true,
      topicKeys: ["series:f1"],
      countryHint: "GB"
    }),
    make(3, "spa-and-monza@example.test", "active", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: [
        "circuit:circuit-de-spa-francorchamps",
        "circuit:autodromo-nazionale-monza"
      ],
      countryHint: "BE"
    }),
    make(4, "motogp-tickets@example.test", "active", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: ["series:motogp", "type:on-sale", "type:sale-ending"],
      countryHint: "ES"
    }),
    make(5, "indycar-wec@example.test", "active", {
      frequencyWeekly: true,
      frequencyInstant: true,
      topicKeys: ["series:indycar", "series:wec"],
      countryHint: "US"
    }),
    make(6, "formula-e-calendar@example.test", "active", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: ["series:formula-e", "type:date-moved", "type:cancelled"],
      countryHint: "DE"
    }),
    make(7, "instant-only@example.test", "active", {
      frequencyWeekly: false,
      frequencyInstant: true,
      topicKeys: ["series:f1", "circuit:silverstone-circuit"],
      countryHint: "GB"
    }),
    make(8, "pending-reader@example.test", "pending", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: ["series:f1"]
    }),
    make(9, "unsubscribed-reader@example.test", "unsubscribed", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: []
    }),
    make(10, "bounced-reader@example.test", "bounced", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: ["series:wec"]
    }),
    make(11, "complained-reader@example.test", "complained", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: ["series:motogp"]
    }),
    make(12, "suppressed-reader@example.test", "suppressed", {
      frequencyWeekly: true,
      frequencyInstant: false,
      topicKeys: ["series:indycar"]
    })
  ]
}

function makeFixtureItem(
  sendDate: Date,
  hoursBefore: number,
  input: {
    id: string
    changeType: SelectNlItem["changeType"]
    seriesKey: string | null
    circuitKey: string | null
    raceKey: string | null
    headline: string
    body: string
    factKey: string
    factValue: Record<string, unknown>
    pagePath: string
    officialSourceUrl: string
    secondarySourceUrl?: string | null
    sourceText: string
    secondarySourceText?: string
    livePageJsonLd: Record<string, unknown>
    race?: RaceRow
  }
): DryRunItemFixture {
  const checkedAt = new Date(sendDate.getTime() - hoursBefore * 3_600_000)
  return {
    item: {
      id: input.id,
      changeType: input.changeType,
      seriesKey: input.seriesKey,
      circuitKey: input.circuitKey,
      raceKey: input.raceKey,
      headline: input.headline,
      body: input.body,
      factKey: input.factKey,
      factValue: input.factValue,
      pagePath: input.pagePath,
      officialSourceUrl: input.officialSourceUrl,
      secondarySourceUrl: input.secondarySourceUrl ?? null,
      sourceCheckedAt: checkedAt,
      confidence: "high",
      status: "verified",
      holdReason: null,
      createdAt: checkedAt,
      updatedAt: checkedAt
    },
    sourceText: input.sourceText,
    secondarySourceText: input.secondarySourceText,
    livePageJsonLd: input.livePageJsonLd,
    race: input.race
  }
}

export function buildDryRunWeeks(): DryRunWeekFixture[] {
  const week1Date = new Date("2026-12-17T15:00:00.000Z")
  const week2Date = new Date("2026-12-24T15:00:00.000Z")
  const week3Date = new Date("2026-12-31T15:00:00.000Z")

  const week1Items: DryRunItemFixture[] = [
    makeFixtureItem(week1Date, 4, {
      id: "wk1-f1-spa-onsale",
      changeType: "on-sale",
      seriesKey: "f1",
      circuitKey: "circuit-de-spa-francorchamps",
      raceKey: "race:belgian-grand-prix-2027-f1-2027",
      headline: "Belgian Grand Prix 2027 Gold grandstand tickets on sale",
      body: "General sale opened on December 16, 2026 for three-day Gold 3 and Gold 7 covered seats at Circuit de Spa-Francorchamps.",
      factKey: "ticket_state",
      factValue: { ticket_state: "on_sale" },
      pagePath: "/races/belgian-grand-prix-2027-f1-2027",
      officialSourceUrl: "https://official.example.test/spa/2027-tickets",
      sourceText:
        "Belgian Grand Prix 2027 ticket_state is on_sale for Gold grandstands.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Belgian Grand Prix 2027",
        startDate: "2027-07-25T13:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        ticket_state: "on_sale"
      },
      race: {
        slug: "belgian-grand-prix-2027-f1-2027",
        status: "upcoming",
        date: new Date("2027-07-25T13:00:00.000Z"),
        weekendStart: new Date("2027-07-23T09:00:00.000Z"),
        weekendEnd: new Date("2027-07-25T17:00:00.000Z"),
        round: 14,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week1Date, 5, {
      id: "wk1-f1-silverstone-grandstands",
      changeType: "grandstands",
      seriesKey: "f1",
      circuitKey: "silverstone-circuit",
      raceKey: null,
      headline: "Silverstone adds covered upper rows to Club Corner for 2027",
      body: "Silverstone confirmed an expanded roof canopy covering twelve upper rows at Club Corner ahead of July 2–4, 2027.",
      factKey: "grandstand_update",
      factValue: { grandstand_update: "club-corner-canopy-2027" },
      pagePath: "/circuits/silverstone-circuit/grandstands",
      officialSourceUrl:
        "https://official.example.test/silverstone/2027-grandstands",
      sourceText:
        "Silverstone confirmed club-corner-canopy-2027 for upper rows.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "Place",
        name: "Silverstone Circuit",
        grandstand_update: "club-corner-canopy-2027"
      }
    }),
    makeFixtureItem(week1Date, 6, {
      id: "wk1-motogp-assen-moved",
      changeType: "date-moved",
      seriesKey: "motogp",
      circuitKey: "tt-circuit-assen",
      raceKey: "race:grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
      headline: "Dutch TT 2027 race date confirmed for June 27, 2027",
      body: "FIM and TT Circuit Assen published the updated 2027 calendar confirming Sunday race day on June 27, 2027.",
      factKey: "date",
      factValue: { date: "2027-06-27" },
      pagePath: "/races/grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
      officialSourceUrl: "https://official.example.test/motogp/assen-2027-date",
      secondarySourceUrl:
        "https://promoter.example.test/tt-assen/2027-calendar",
      sourceText:
        "Grand Prix of the Netherlands 2027 confirmed for 2027-06-27.",
      secondarySourceText:
        "TT Circuit Assen schedule updated to 2027-06-27 for Sunday race.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Grand Prix of the Netherlands 2027 (Dutch TT)",
        startDate: "2027-06-27T12:00:00.000Z",
        eventStatus: "https://schema.org/EventRescheduled"
      },
      race: {
        slug: "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
        status: "upcoming",
        date: new Date("2027-06-27T12:00:00.000Z"),
        weekendStart: new Date("2027-06-25T08:00:00.000Z"),
        weekendEnd: new Date("2027-06-27T16:00:00.000Z"),
        round: 10,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week1Date, 7, {
      id: "wk1-wec-lemans-sale-ending",
      changeType: "sale-ending",
      seriesKey: "wec",
      circuitKey: "circuit-de-la-sarthe",
      raceKey: "race:24-hours-of-le-mans-2027-wec-2027",
      headline:
        "24 Hours of Le Mans 2027 member ticket allocation closes December 21, 2026",
      body: "The official member ticket window for 24 Hours of Le Mans 2027 grandstand and camping passes closes at 17:00 CET on December 21, 2026.",
      factKey: "sale_window",
      factValue: { sale_window: "2026-12-21" },
      pagePath: "/races/24-hours-of-le-mans-2027-wec-2027",
      officialSourceUrl: "https://official.example.test/lemans/2027-window",
      sourceText:
        "Member ticket window for 24 Hours of Le Mans 2027 closes 2026-12-21.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "24 Hours of Le Mans 2027",
        startDate: "2027-06-12T14:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        sale_window: "2026-12-21"
      },
      race: {
        slug: "24-hours-of-le-mans-2027-wec-2027",
        status: "upcoming",
        date: new Date("2027-06-12T14:00:00.000Z"),
        weekendStart: new Date("2027-06-09T09:00:00.000Z"),
        weekendEnd: new Date("2027-06-13T16:00:00.000Z"),
        round: 4,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week1Date, 8, {
      id: "wk1-indycar-ims-hospitality",
      changeType: "hospitality-price",
      seriesKey: "indycar",
      circuitKey: "indianapolis-motor-speedway",
      raceKey: "race:111th-running-of-the-indianapolis-500-2027-indycar-2027",
      headline:
        "Indianapolis 500 2027 Hulman Terrace Club hospitality pricing published",
      body: "Indianapolis Motor Speedway published 2027 public pricing for Hulman Terrace Club suites ahead of the May 30, 2027 race.",
      factKey: "hospitality_tier",
      factValue: { hospitality_tier: "hulman-terrace-2027" },
      pagePath: "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027",
      officialSourceUrl: "https://official.example.test/ims/2027-hospitality",
      sourceText: "IMS released hulman-terrace-2027 hospitality suite pricing.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Indianapolis 500 2027",
        startDate: "2027-05-30T16:45:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        hospitality_tier: "hulman-terrace-2027"
      },
      race: {
        slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
        status: "upcoming",
        date: new Date("2027-05-30T16:45:00.000Z"),
        weekendStart: new Date("2027-05-28T12:00:00.000Z"),
        weekendEnd: new Date("2027-05-30T21:00:00.000Z"),
        round: 6,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week1Date, 9, {
      id: "wk1-fe-jarama-cancelled",
      changeType: "cancelled",
      seriesKey: "formula-e",
      circuitKey: "circuito-del-jarama",
      raceKey: "race:madrid-e-prix-2027-race-2-formula-e-2027",
      headline:
        "Madrid E-Prix 2027 Race 2 removed from the provisional schedule",
      body: "Formula E and the Circuito del Jarama promoter confirmed that Race 2 has been cancelled while Race 1 remains on the 2027 calendar.",
      factKey: "status",
      factValue: { status: "cancelled" },
      pagePath: "/races/madrid-e-prix-2027-race-2-formula-e-2027",
      officialSourceUrl:
        "https://official.example.test/formula-e/madrid-2027-update",
      secondarySourceUrl:
        "https://promoter.example.test/jarama/2027-doubleheader-update",
      sourceText: "Madrid E-Prix 2027 Race 2 status is cancelled.",
      secondarySourceText:
        "Circuito del Jarama confirms Race 2 is cancelled for 2027.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Madrid E-Prix 2027 (Race 2)",
        startDate: "2027-04-18T13:00:00.000Z",
        eventStatus: "https://schema.org/EventCancelled"
      },
      race: {
        slug: "madrid-e-prix-2027-race-2-formula-e-2027",
        status: "cancelled",
        date: new Date("2027-04-18T13:00:00.000Z"),
        weekendStart: null,
        weekendEnd: null,
        round: 8,
        cancellationReason: "Calendar condensed to single-race format"
      }
    }),
    makeFixtureItem(week1Date, 10, {
      id: "wk1-f1-monza-transport",
      changeType: "transport",
      seriesKey: "f1",
      circuitKey: "autodromo-nazionale-monza",
      raceKey: null,
      headline: "Monza publishes 2027 Biassono rail shuttle timetable",
      body: "Regional rail shuttles will run every 12 minutes from Monza station, about 6 km (3.7 miles) south of the main paddock gates, with advance return tickets.",
      factKey: "transport_update",
      factValue: { transport_update: "monza-biassono-shuttle-2027" },
      pagePath: "/circuits/autodromo-nazionale-monza",
      officialSourceUrl: "https://official.example.test/monza/2027-transport",
      sourceText:
        "Monza 2027 transport plan confirms monza-biassono-shuttle-2027 service.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "Place",
        name: "Autodromo Nazionale Monza",
        transport_update: "monza-biassono-shuttle-2027"
      }
    })
  ]

  const week2Items: DryRunItemFixture[] = [
    makeFixtureItem(week2Date, 3, {
      id: "wk2-f1-monaco-onsale",
      changeType: "on-sale",
      seriesKey: "f1",
      circuitKey: "circuit-de-monaco",
      raceKey: "race:monaco-grand-prix-2027-f1-2027",
      headline:
        "Monaco Grand Prix 2027 Grandstand K and T weekend passes on sale",
      body: "Automobile Club de Monaco opened public weekend pass sales for Grandstand K and Grandstand T ahead of June 6, 2027.",
      factKey: "ticket_state",
      factValue: { ticket_state: "on_sale" },
      pagePath: "/races/monaco-grand-prix-2027-f1-2027",
      officialSourceUrl: "https://official.example.test/monaco/2027-tickets",
      sourceText:
        "Monaco Grand Prix 2027 Grandstand K and T passes are on_sale.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Monaco Grand Prix 2027",
        startDate: "2027-06-06T13:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        ticket_state: "on_sale"
      },
      race: {
        slug: "monaco-grand-prix-2027-f1-2027",
        status: "upcoming",
        date: new Date("2027-06-06T13:00:00.000Z"),
        weekendStart: new Date("2027-06-04T09:00:00.000Z"),
        weekendEnd: new Date("2027-06-06T17:00:00.000Z"),
        round: 8,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week2Date, 4, {
      id: "wk2-f1-spa-transport",
      changeType: "transport",
      seriesKey: "f1",
      circuitKey: "circuit-de-spa-francorchamps",
      raceKey: null,
      headline: "Spa-Francorchamps opens pre-booking for Verviers rail shuttles",
      body: "Official weekend shuttle passes from Verviers-Central station, about 18 km (11 miles) north-west of the circuit, are now open for pre-booking.",
      factKey: "transport_update",
      factValue: { transport_update: "verviers-rail-shuttle-2027" },
      pagePath: "/circuits/circuit-de-spa-francorchamps",
      officialSourceUrl: "https://official.example.test/spa/2027-access",
      sourceText:
        "Spa-Francorchamps confirms verviers-rail-shuttle-2027 bookings open.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "Place",
        name: "Circuit de Spa-Francorchamps",
        transport_update: "verviers-rail-shuttle-2027"
      }
    }),
    makeFixtureItem(week2Date, 5, {
      id: "wk2-motogp-mugello-onsale",
      changeType: "on-sale",
      seriesKey: "motogp",
      circuitKey: "autodromo-internazionale-del-mugello",
      raceKey: "race:grand-prix-of-italy-2027-motogp-2027",
      headline:
        "Italian MotoGP 2027 Tribuna Centrale early-bird tickets released",
      body: "Mugello opened the 2027 early-bird allocation for Tribuna Centrale and Poggio Secco seating ahead of May 30, 2027.",
      factKey: "ticket_state",
      factValue: { ticket_state: "early_bird_on_sale" },
      pagePath: "/races/grand-prix-of-italy-2027-motogp-2027",
      officialSourceUrl: "https://official.example.test/mugello/2027-tickets",
      sourceText:
        "Grand Prix of Italy 2027 tickets are early_bird_on_sale now.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Grand Prix of Italy 2027",
        startDate: "2027-05-30T12:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        ticket_state: "early_bird_on_sale"
      },
      race: {
        slug: "grand-prix-of-italy-2027-motogp-2027",
        status: "upcoming",
        date: new Date("2027-05-30T12:00:00.000Z"),
        weekendStart: new Date("2027-05-28T08:00:00.000Z"),
        weekendEnd: new Date("2027-05-30T16:00:00.000Z"),
        round: 7,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week2Date, 6, {
      id: "wk2-wec-spa-date-moved",
      changeType: "date-moved",
      seriesKey: "wec",
      circuitKey: "circuit-de-spa-francorchamps",
      raceKey: "race:totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
      headline: "6 Hours of Spa-Francorchamps 2027 moved to May 8, 2027",
      body: "FIA WEC and Circuit de Spa-Francorchamps confirmed a one-week calendar shift placing the six-hour race on May 8, 2027.",
      factKey: "date",
      factValue: { date: "2027-05-08" },
      pagePath: "/races/totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
      officialSourceUrl: "https://official.example.test/wec/spa-2027-calendar",
      secondarySourceUrl:
        "https://promoter.example.test/spa/2027-wec-announcement",
      sourceText: "6 Hours of Spa-Francorchamps 2027 race date is 2027-05-08.",
      secondarySourceText:
        "Spa-Francorchamps confirmed the WEC race moves to 2027-05-08.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "TotalEnergies 6 Hours of Spa-Francorchamps 2027",
        startDate: "2027-05-08T12:00:00.000Z",
        eventStatus: "https://schema.org/EventRescheduled"
      },
      race: {
        slug: "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
        status: "upcoming",
        date: new Date("2027-05-08T12:00:00.000Z"),
        weekendStart: new Date("2027-05-06T09:00:00.000Z"),
        weekendEnd: new Date("2027-05-08T19:00:00.000Z"),
        round: 3,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week2Date, 7, {
      id: "wk2-indycar-longbeach-grandstands",
      changeType: "grandstands",
      seriesKey: "indycar",
      circuitKey: "streets-of-long-beach",
      raceKey: null,
      headline:
        "Long Beach adds shaded seating tier to Grandstand 18 for 2027",
      body: "Grand Prix of Long Beach confirmed an expanded shaded upper tier on Grandstand 18 along Shoreline Drive for the April 16–18, 2027 weekend.",
      factKey: "grandstand_update",
      factValue: { grandstand_update: "grandstand-18-shade-2027" },
      pagePath: "/circuits/streets-of-long-beach/grandstands",
      officialSourceUrl:
        "https://official.example.test/long-beach/2027-grandstands",
      sourceText:
        "Grand Prix of Long Beach announced grandstand-18-shade-2027.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "Place",
        name: "Streets of Long Beach",
        grandstand_update: "grandstand-18-shade-2027"
      }
    }),
    makeFixtureItem(week2Date, 8, {
      id: "wk2-fe-berlin-date-moved",
      changeType: "date-moved",
      seriesKey: "formula-e",
      circuitKey: "tempelhof-airport-street-circuit",
      raceKey: "race:berlin-e-prix-2027-race-1-formula-e-2027",
      headline: "Berlin E-Prix 2027 Race 1 confirmed for May 15, 2027",
      body: "Formula E and the Berlin promoter confirmed that Race 1 at Tempelhof Airport moves to Saturday, May 15, 2027.",
      factKey: "date",
      factValue: { date: "2027-05-15" },
      pagePath: "/races/berlin-e-prix-2027-race-1-formula-e-2027",
      officialSourceUrl: "https://official.example.test/formula-e/berlin-2027",
      secondarySourceUrl:
        "https://promoter.example.test/tempelhof/2027-schedule",
      sourceText: "Berlin E-Prix 2027 Race 1 rescheduled to 2027-05-15.",
      secondarySourceText:
        "Tempelhof promoter confirms Race 1 runs on 2027-05-15.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Berlin E-Prix 2027 (Race 1)",
        startDate: "2027-05-15T13:00:00.000Z",
        eventStatus: "https://schema.org/EventRescheduled"
      },
      race: {
        slug: "berlin-e-prix-2027-race-1-formula-e-2027",
        status: "upcoming",
        date: new Date("2027-05-15T13:00:00.000Z"),
        weekendStart: new Date("2027-05-15T08:00:00.000Z"),
        weekendEnd: new Date("2027-05-16T17:00:00.000Z"),
        round: 9,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week2Date, 9, {
      id: "wk2-f1-cota-hospitality",
      changeType: "hospitality-price",
      seriesKey: "f1",
      circuitKey: "circuit-of-the-americas",
      raceKey: "race:united-states-grand-prix-2027-f1-2027",
      headline:
        "United States Grand Prix 2027 Main Grandstand Club packages updated",
      body: "Circuit of The Americas released 2027 three-day Main Grandstand Club hospitality pricing ahead of October 24, 2027.",
      factKey: "hospitality_tier",
      factValue: { hospitality_tier: "main-grandstand-club-2027" },
      pagePath: "/races/united-states-grand-prix-2027-f1-2027",
      officialSourceUrl: "https://official.example.test/cota/2027-hospitality",
      sourceText:
        "COTA published main-grandstand-club-2027 three-day hospitality rates.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "United States Grand Prix 2027",
        startDate: "2027-10-24T19:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        hospitality_tier: "main-grandstand-club-2027"
      },
      race: {
        slug: "united-states-grand-prix-2027-f1-2027",
        status: "upcoming",
        date: new Date("2027-10-24T19:00:00.000Z"),
        weekendStart: new Date("2027-10-22T14:00:00.000Z"),
        weekendEnd: new Date("2027-10-24T23:00:00.000Z"),
        round: 19,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week2Date, 10, {
      id: "wk2-motogp-jerez-sale-ending",
      changeType: "sale-ending",
      seriesKey: "motogp",
      circuitKey: "circuito-de-jerez-angel-nieto",
      raceKey: "race:grand-prix-of-spain-2027-motogp-2027",
      headline: "Spanish MotoGP 2027 early-bird discount ends December 31, 2026",
      body: "Circuito de Jerez confirmed that the discounted early-bird ticket window for Grandstand X1 and X2 closes on December 31, 2026.",
      factKey: "sale_window",
      factValue: { sale_window: "2026-12-31" },
      pagePath: "/races/grand-prix-of-spain-2027-motogp-2027",
      officialSourceUrl: "https://official.example.test/jerez/2027-early-bird",
      sourceText:
        "Circuito de Jerez early-bird pricing closes on 2026-12-31.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Grand Prix of Spain 2027",
        startDate: "2027-04-25T12:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        sale_window: "2026-12-31"
      },
      race: {
        slug: "grand-prix-of-spain-2027-motogp-2027",
        status: "upcoming",
        date: new Date("2027-04-25T12:00:00.000Z"),
        weekendStart: new Date("2027-04-23T08:00:00.000Z"),
        weekendEnd: new Date("2027-04-25T16:00:00.000Z"),
        round: 5,
        cancellationReason: null
      }
    })
  ]

  const week3Items: DryRunItemFixture[] = [
    makeFixtureItem(week3Date, 3, {
      id: "wk3-f1-suzuka-onsale",
      changeType: "on-sale",
      seriesKey: "f1",
      circuitKey: "suzuka-international-racing-course",
      raceKey: "race:japanese-grand-prix-2027-f1-2027",
      headline: "Japanese Grand Prix 2027 Grandstand B2 seats on general sale",
      body: "Suzuka Circuit opened general sale for Grandstand B2 and Q2 reserved weekend tickets ahead of March 28, 2027.",
      factKey: "ticket_state",
      factValue: { ticket_state: "on_sale" },
      pagePath: "/races/japanese-grand-prix-2027-f1-2027",
      officialSourceUrl: "https://official.example.test/suzuka/2027-tickets",
      sourceText: "Japanese Grand Prix 2027 tickets are on_sale at Suzuka.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Japanese Grand Prix 2027",
        startDate: "2027-03-28T05:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        ticket_state: "on_sale"
      },
      race: {
        slug: "japanese-grand-prix-2027-f1-2027",
        status: "upcoming",
        date: new Date("2027-03-28T05:00:00.000Z"),
        weekendStart: new Date("2027-03-26T02:00:00.000Z"),
        weekendEnd: new Date("2027-03-28T09:00:00.000Z"),
        round: 3,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week3Date, 4, {
      id: "wk3-f1-montreal-transport",
      changeType: "transport",
      seriesKey: "f1",
      circuitKey: "circuit-gilles-villeneuve",
      raceKey: null,
      headline: "Montreal STM extends Yellow Line race-weekend Metro passes",
      body: "STM confirmed three-day race passes for Jean-Drapeau station, about 4.2 km (2.6 miles) from downtown Montreal, covering June 11–13, 2027.",
      factKey: "transport_update",
      factValue: { transport_update: "stm-yellow-line-pass-2027" },
      pagePath: "/circuits/circuit-gilles-villeneuve",
      officialSourceUrl: "https://official.example.test/montreal/2027-metro",
      sourceText: "STM confirmed stm-yellow-line-pass-2027 for race weekend.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "Place",
        name: "Circuit Gilles Villeneuve",
        transport_update: "stm-yellow-line-pass-2027"
      }
    }),
    makeFixtureItem(week3Date, 5, {
      id: "wk3-motogp-sachsenring-grandstands",
      changeType: "grandstands",
      seriesKey: "motogp",
      circuitKey: "sachsenring",
      raceKey: null,
      headline: "Sachsenring expands T4 Waterfall grandstand seating for 2027",
      body: "Sachsenring confirmed additional numbered rows and a larger viewing screen at Turn 4 for the July 11, 2027 race weekend.",
      factKey: "grandstand_update",
      factValue: { grandstand_update: "t4-waterfall-expansion-2027" },
      pagePath: "/circuits/sachsenring/grandstands",
      officialSourceUrl:
        "https://official.example.test/sachsenring/2027-grandstands",
      sourceText: "Sachsenring announced t4-waterfall-expansion-2027.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "Place",
        name: "Sachsenring",
        grandstand_update: "t4-waterfall-expansion-2027"
      }
    }),
    makeFixtureItem(week3Date, 6, {
      id: "wk3-wec-fuji-onsale",
      changeType: "on-sale",
      seriesKey: "wec",
      circuitKey: "fuji-speedway",
      raceKey: "race:6-hours-of-fuji-2027-wec-2027",
      headline: "6 Hours of Fuji 2027 paddock and grandstand passes on sale",
      body: "Fuji Speedway opened advance ticket sales for main grandstand and paddock access ahead of the September 26, 2027 endurance round.",
      factKey: "ticket_state",
      factValue: { ticket_state: "on_sale" },
      pagePath: "/races/6-hours-of-fuji-2027-wec-2027",
      officialSourceUrl: "https://official.example.test/fuji/2027-wec-tickets",
      sourceText: "6 Hours of Fuji 2027 passes are now on_sale.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "6 Hours of Fuji 2027",
        startDate: "2027-09-26T02:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        ticket_state: "on_sale"
      },
      race: {
        slug: "6-hours-of-fuji-2027-wec-2027",
        status: "upcoming",
        date: new Date("2027-09-26T02:00:00.000Z"),
        weekendStart: new Date("2027-09-24T01:00:00.000Z"),
        weekendEnd: new Date("2027-09-26T10:00:00.000Z"),
        round: 7,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week3Date, 7, {
      id: "wk3-indycar-roadamerica-sale-ending",
      changeType: "sale-ending",
      seriesKey: "indycar",
      circuitKey: "road-america",
      raceKey: "race:grand-prix-at-road-america-2027-indycar-2027",
      headline:
        "Road America 2027 early camping renewal window closes January 8, 2027",
      body: "Road America confirmed that renewal pricing for infield tent and RV camping pitches ends on January 8, 2027.",
      factKey: "sale_window",
      factValue: { sale_window: "2027-01-08" },
      pagePath: "/races/grand-prix-at-road-america-2027-indycar-2027",
      officialSourceUrl: "https://official.example.test/road-america/2027-camp",
      sourceText:
        "Road America infield camping renewal closes on 2027-01-08.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Road America 2027",
        startDate: "2027-06-20T17:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        sale_window: "2027-01-08"
      },
      race: {
        slug: "grand-prix-at-road-america-2027-indycar-2027",
        status: "upcoming",
        date: new Date("2027-06-20T17:00:00.000Z"),
        weekendStart: new Date("2027-06-18T13:00:00.000Z"),
        weekendEnd: new Date("2027-06-20T21:00:00.000Z"),
        round: 8,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week3Date, 8, {
      id: "wk3-fe-tokyo-date-moved",
      changeType: "date-moved",
      seriesKey: "formula-e",
      circuitKey: "tokyo-street-circuit",
      raceKey: "race:tokyo-e-prix-2027-race-1-formula-e-2027",
      headline: "Tokyo E-Prix 2027 Race 1 confirmed for July 24, 2027",
      body: "Formula E and the Tokyo waterfront organiser confirmed the updated summer date of July 24, 2027 for Race 1.",
      factKey: "date",
      factValue: { date: "2027-07-24" },
      pagePath: "/races/tokyo-e-prix-2027-race-1-formula-e-2027",
      officialSourceUrl: "https://official.example.test/formula-e/tokyo-2027",
      secondarySourceUrl: "https://promoter.example.test/tokyo-eprix/2027-date",
      sourceText: "Tokyo E-Prix 2027 Race 1 moves to 2027-07-24.",
      secondarySourceText: "Tokyo waterfront organiser confirms 2027-07-24.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Tokyo E-Prix 2027 (Race 1)",
        startDate: "2027-07-24T06:00:00.000Z",
        eventStatus: "https://schema.org/EventRescheduled"
      },
      race: {
        slug: "tokyo-e-prix-2027-race-1-formula-e-2027",
        status: "upcoming",
        date: new Date("2027-07-24T06:00:00.000Z"),
        weekendStart: new Date("2027-07-24T01:00:00.000Z"),
        weekendEnd: new Date("2027-07-25T09:00:00.000Z"),
        round: 14,
        cancellationReason: null
      }
    }),
    makeFixtureItem(week3Date, 9, {
      id: "wk3-f1-yas-marina-hospitality",
      changeType: "hospitality-price",
      seriesKey: "f1",
      circuitKey: "yas-marina-circuit",
      raceKey: "race:abu-dhabi-grand-prix-2027-f1-2027",
      headline: "Abu Dhabi Grand Prix 2027 Marina Views hospitality tier listed",
      body: "Yas Marina Circuit published 2027 weekend pricing for Marina Views terrace hospitality ahead of the December 5, 2027 finale.",
      factKey: "hospitality_tier",
      factValue: { hospitality_tier: "marina-views-2027" },
      pagePath: "/races/abu-dhabi-grand-prix-2027-f1-2027",
      officialSourceUrl:
        "https://official.example.test/yas-marina/2027-hospitality",
      sourceText: "Yas Marina Circuit released marina-views-2027 tier rates.",
      livePageJsonLd: {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: "Abu Dhabi Grand Prix 2027",
        startDate: "2027-12-05T13:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled",
        hospitality_tier: "marina-views-2027"
      },
      race: {
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        status: "upcoming",
        date: new Date("2027-12-05T13:00:00.000Z"),
        weekendStart: new Date("2027-12-03T09:00:00.000Z"),
        weekendEnd: new Date("2027-12-05T17:00:00.000Z"),
        round: 24,
        cancellationReason: null
      }
    })
  ]

  return [
    {
      runNumber: 1,
      dateIso: DRY_RUN_THURSDAYS[0],
      sendDate: week1Date,
      items: week1Items
    },
    {
      runNumber: 2,
      dateIso: DRY_RUN_THURSDAYS[1],
      sendDate: week2Date,
      items: week2Items
    },
    {
      runNumber: 3,
      dateIso: DRY_RUN_THURSDAYS[2],
      sendDate: week3Date,
      items: week3Items
    }
  ]
}

function buildLivePageHtml(jsonLd: Record<string, unknown>): string {
  return `<!doctype html><html lang="en"><head><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head><body><h1>${String(jsonLd.name ?? "PitLane Travel")}</h1></body></html>`
}

export function createDryRunFixtureServices(
  weeks: readonly DryRunWeekFixture[]
): {
  fetch: FetchLike
  getRaceBySlug: (slug: string) => Promise<RaceRow | null>
} {
  const responses = new Map<string, { body: string; contentType: string }>()
  const races = new Map<string, RaceRow>()

  responses.set(`${SITE_ORIGIN}/`, {
    body: "<!doctype html><html><body>PitLane Travel</body></html>",
    contentType: "text/html; charset=utf-8"
  })
  responses.set(`${SITE_ORIGIN}/privacy`, {
    body: "<!doctype html><html><body>Privacy Policy</body></html>",
    contentType: "text/html; charset=utf-8"
  })

  for (const week of weeks) {
    for (const entry of week.items) {
      if (entry.item.officialSourceUrl) {
        responses.set(entry.item.officialSourceUrl, {
          body: entry.sourceText,
          contentType: "text/plain; charset=utf-8"
        })
      }
      if (entry.item.secondarySourceUrl && entry.secondarySourceText) {
        responses.set(entry.item.secondarySourceUrl, {
          body: entry.secondarySourceText,
          contentType: "text/plain; charset=utf-8"
        })
      }
      if (entry.item.pagePath) {
        responses.set(`${SITE_ORIGIN}${entry.item.pagePath}`, {
          body: buildLivePageHtml(entry.livePageJsonLd),
          contentType: "text/html; charset=utf-8"
        })
      }
      if (entry.race?.slug) {
        races.set(entry.race.slug, entry.race)
      }
    }
  }

  const fixtureFetch: FetchLike = async (input, init) => {
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url
    const method = (init?.method ?? "GET").toUpperCase()
    const parsed = new URL(rawUrl)
    const normalizedKey = `${parsed.origin}${parsed.pathname}`
    const match = responses.get(rawUrl) ?? responses.get(normalizedKey)

    if (!match) {
      return new Response("Not Found", { status: 404 })
    }

    return new Response(method === "HEAD" ? null : match.body, {
      status: 200,
      headers: { "content-type": match.contentType }
    })
  }

  const getRaceBySlug = async (slug: string): Promise<RaceRow | null> => {
    const found = races.get(slug)
    return found ? { ...found } : null
  }

  return { fetch: fixtureFetch, getRaceBySlug }
}

function decodeHtmlEntities(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
}

function extractAnchorUrls(html: string): string[] {
  const urls: string[] = []
  const re = /<a\b[^>]*\bhref\s*=\s*"([^"]+)"/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(html)) !== null) {
    urls.push(decodeHtmlEntities(match[1]))
  }
  return urls
}

function extractTextUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s)>\]]+/g) ?? []
  return matches.map(url => url.replace(/[.,;]+$/, ""))
}

interface ParsedImageTag {
  raw: string
  src: string
  alt: string | null
  width: number | null
  height: number | null
  style: string
}

function extractImages(html: string): ParsedImageTag[] {
  const images: ParsedImageTag[] = []
  const imgRe = /<img\b([^>]*)>/gi
  let match: RegExpExecArray | null
  while ((match = imgRe.exec(html)) !== null) {
    const attrs = match[1]
    const attrValue = (name: string): string | null => {
      const m = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i").exec(attrs)
      return m ? decodeHtmlEntities(m[1]) : null
    }
    const widthRaw = attrValue("width")
    const heightRaw = attrValue("height")
    const width = widthRaw !== null ? Number.parseFloat(widthRaw) : null
    const height = heightRaw !== null ? Number.parseFloat(heightRaw) : null
    images.push({
      raw: match[0],
      src: attrValue("src") ?? "",
      alt: attrValue("alt"),
      width: Number.isFinite(width) ? width : null,
      height: Number.isFinite(height) ? height : null,
      style: attrValue("style") ?? ""
    })
  }
  return images
}

function stripHtmlVisibleText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  )
}

function isExpectedDryRunGateFailure(record: GateResultRecord): boolean {
  if (record.passed) return false
  if (record.gate === GATE_FOOTER) {
    const problems = record.detail.problems
    return (
      Array.isArray(problems) &&
      problems.length === 1 &&
      problems[0] === "postal address is still the placeholder"
    )
  }
  if (record.gate === GATE_KILL_SWITCH) {
    return (
      record.detail.sendingEnabled === false &&
      record.detail.paused !== true &&
      (typeof record.detail.dailySendCap !== "number" ||
        typeof record.detail.sentToday !== "number" ||
        record.detail.sentToday < record.detail.dailySendCap)
    )
  }
  return false
}

function checkLinksAndUtms(
  htmlUrls: readonly string[],
  textUrls: readonly string[],
  expectedCampaign: string
): DryRunCheckOutcome {
  const allUrls = [...new Set([...htmlUrls, ...textUrls])]
  const problems: string[] = []
  let contentLinkCount = 0
  let tokenLinkCount = 0

  for (const rawUrl of allUrls) {
    if (rawUrl.toLowerCase().startsWith("mailto:")) continue
    let parsed: URL
    try {
      parsed = new URL(rawUrl)
    } catch {
      problems.push(`invalid URL: ${rawUrl}`)
      continue
    }

    if (!isPitLaneTravelUrl(parsed)) continue

    if (isNewsletterTokenUrl(parsed)) {
      tokenLinkCount += 1
      for (const key of TRACKING_QUERY_KEYS) {
        if (parsed.searchParams.has(key)) {
          problems.push(`token link carries ${key}: ${rawUrl}`)
        }
      }
      continue
    }

    contentLinkCount += 1
    const pathname = parsed.pathname.toLowerCase()
    if (
      pathname === "/updates" ||
      pathname.startsWith("/updates/") ||
      pathname === "/newsletter/issues" ||
      pathname.startsWith("/newsletter/issues/")
    ) {
      problems.push(`phase-2 link found in digest: ${rawUrl}`)
    }
    if (parsed.searchParams.get("utm_source") !== EMAIL_UTM_SOURCE) {
      problems.push(`missing/wrong utm_source on ${rawUrl}`)
    }
    if (parsed.searchParams.get("utm_medium") !== EMAIL_UTM_MEDIUM) {
      problems.push(`missing/wrong utm_medium on ${rawUrl}`)
    }
    if (parsed.searchParams.get("utm_campaign") !== expectedCampaign) {
      problems.push(
        `expected utm_campaign=${expectedCampaign} on ${rawUrl}, got ${parsed.searchParams.get("utm_campaign") ?? "none"}`
      )
    }
    for (const [key, value] of parsed.searchParams.entries()) {
      if (value.includes("@") || FORBIDDEN_UUID_RE.test(value)) {
        problems.push(`personal identifier in query param ${key} on ${rawUrl}`)
      }
    }
  }

  if (contentLinkCount === 0) {
    problems.push("no PitLane Travel content links found")
  }
  if (tokenLinkCount === 0) {
    problems.push("no newsletter token links found")
  }

  return {
    name: "Digest UTM tags & clean token links",
    passed: problems.length === 0,
    detail:
      problems.length === 0
        ? `${contentLinkCount} tagged digest link(s), ${tokenLinkCount} clean token link(s)`
        : problems.join("; ")
  }
}

function checkListUnsubscribeHelper(
  headers: ListUnsubscribeHeaders
): DryRunCheckOutcome {
  const listHeader = headers["List-Unsubscribe"] ?? ""
  const postHeader = headers["List-Unsubscribe-Post"] ?? ""
  const hasHttpsOneClick = listHeader.includes(`<${SITE_ORIGIN}/n/u/`)
  const hasMailto = listHeader.includes(`<${LIST_UNSUBSCRIBE_MAILTO}>`)
  const hasNoUtm = !listHeader.includes("utm_")
  const hasPostValue = postHeader === LIST_UNSUBSCRIBE_POST_VALUE
  const passed = hasHttpsOneClick && hasMailto && hasNoUtm && hasPostValue
  return {
    name: "List-Unsubscribe helper output",
    passed,
    detail: passed
      ? "RFC 8058 one-click URL, mailto, and List-Unsubscribe-Post present"
      : `invalid headers: List-Unsubscribe=${listHeader}, List-Unsubscribe-Post=${postHeader}`
  }
}

function checkDatesMonthFirst(
  sendDate: Date,
  fields: { subject: string; previewText: string; html: string; text: string }
): DryRunCheckOutcome {
  const expectedDate = formatDigestDate(sendDate)
  const visibleHtml = stripHtmlVisibleText(fields.html)
  const checks: Array<[string, string]> = [
    ["subject", fields.subject],
    ["preview", fields.previewText],
    ["html", visibleHtml],
    ["text", fields.text]
  ]
  const problems: string[] = []
  if (!fields.subject.includes(expectedDate)) {
    problems.push(`subject missing month-first send date "${expectedDate}"`)
  }
  if (!visibleHtml.includes(expectedDate)) {
    problems.push(`html missing month-first send date "${expectedDate}"`)
  }
  if (!fields.text.includes(expectedDate)) {
    problems.push(`text missing month-first send date "${expectedDate}"`)
  }
  for (const [label, content] of checks) {
    if (DAY_FIRST_DATE_RE.test(content)) {
      problems.push(`day-first date in ${label}`)
    }
    if (NUMERIC_DATE_RE.test(content)) {
      problems.push(`numeric slash date in ${label}`)
    }
  }
  return {
    name: "Dates month-first",
    passed: problems.length === 0,
    detail:
      problems.length === 0
        ? `contains "${expectedDate}" with zero day-first or numeric dates`
        : problems.join("; ")
  }
}

function checkNoInternalStrings(
  fields: {
    subject: string
    previewText: string
    html: string
    text: string
    altText: string[]
    linkUrls: string[]
  },
  leakFindings: readonly LeakFinding[]
): DryRunCheckOutcome {
  const publicLeaks = scanForLeaks(
    {
      subject: fields.subject,
      preheader: fields.previewText,
      html: fields.html,
      text: fields.text,
      altText: fields.altText,
      linkUrls: fields.linkUrls
    },
    FORBIDDEN_PUBLIC_COPY
  )
  const newsletterLeaks = scanForLeaks(
    {
      subject: fields.subject,
      preheader: fields.previewText,
      html: fields.html,
      text: fields.text,
      altText: fields.altText,
      linkUrls: fields.linkUrls
    },
    NEWSLETTER_LEAK_PATTERNS
  )
  const visible = `${fields.subject}\n${fields.previewText}\n${stripHtmlVisibleText(fields.html)}\n${fields.text}`
  const problems: string[] = []
  if (publicLeaks.length > 0) {
    problems.push(`${publicLeaks.length} public-hygiene leak(s)`)
  }
  if (newsletterLeaks.length > 0) {
    problems.push(`${newsletterLeaks.length} newsletter denylist leak(s)`)
  }
  if (leakFindings.length > 0) {
    problems.push(`${leakFindings.length} full leak-scan finding(s)`)
  }
  if (/\bmonthly\b/i.test(visible)) {
    problems.push("contains monthly wording")
  }
  if (/\/updates(?:\/|$)|\/newsletter\/issues(?:\/|$)/i.test(fields.html)) {
    problems.push("contains phase-2 archive or changelog link")
  }
  return {
    name: "No internal strings",
    passed: problems.length === 0,
    detail:
      problems.length === 0
        ? "0 forbidden patterns, 0 phase-2 paths, 0 monthly strings"
        : problems.join("; ")
  }
}

function checkNoTrackingPixel(
  images: readonly ParsedImageTag[]
): DryRunCheckOutcome {
  const suspicious: string[] = []
  for (const img of images) {
    const tinyDimension =
      (img.width !== null && img.width <= 1) ||
      (img.height !== null && img.height <= 1)
    const hiddenStyle =
      /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\b|;)|width\s*:\s*[01]px|height\s*:\s*[01]px/i.test(
        img.style
      )
    const pixelUrl = PIXEL_URL_RE.test(img.src)
    if (tinyDimension || hiddenStyle || pixelUrl) {
      suspicious.push(img.src || img.raw.slice(0, 80))
    }
  }
  return {
    name: "No tracking pixel",
    passed: suspicious.length === 0,
    detail:
      suspicious.length === 0
        ? `0 tracking pixels across ${images.length} image(s)`
        : `suspicious image(s): ${suspicious.join(", ")}`
  }
}

function checkAllImagesHaveAlt(
  images: readonly ParsedImageTag[]
): DryRunCheckOutcome {
  if (images.length === 0) {
    return {
      name: "All images have alt text",
      passed: false,
      detail: "no images found in rendered digest HTML"
    }
  }
  const missing = images.filter(img => !img.alt || img.alt.trim().length === 0)
  return {
    name: "All images have alt text",
    passed: missing.length === 0,
    detail:
      missing.length === 0
        ? `${images.length}/${images.length} image(s) carry non-empty alt text`
        : `${missing.length} image(s) missing alt text`
  }
}

function buildSummaryMarkdown(summary: DryRunHarnessSummary): string {
  const checkColumns: Array<[string, string]> = [
    ["statusIsDryRun", "Status `dry_run`"],
    ["counterDecremented", "Counter decremented"],
    ["transportCallCountZero", "Transport = 0"],
    ["leakScanClean", "Leak scan"],
    ["linksUtmAndTokenRules", "UTM & token links"],
    ["listUnsubscribePresent", "List-Unsubscribe"],
    ["datesMonthFirst", "Month-first dates"],
    ["noInternalStrings", "No internal strings"],
    ["noTrackingPixel", "No tracking pixel"],
    ["allImagesHaveAltText", "Image alt text"],
    ["postalPlaceholderInFooter", "Postal placeholder"],
    ["expectedVsUnexpectedGateFailures", "Expected vs unexpected gates"]
  ]

  const header = [
    "Run",
    "Issue Key",
    "Counter",
    ...checkColumns.map(([, title]) => title),
    "Expected dry-run gate failures",
    "Unexpected gate failures",
    "Overall"
  ]

  const rows = summary.runs.map(run => {
    const expectedList =
      run.expectedDryRunGateFailures.map(g => g.gate).join(", ") || "none"
    const unexpectedList =
      run.unexpectedGateFailures.map(g => g.gate).join(", ") || "none"
    return [
      `run-${run.runNumber}`,
      `\`${run.issueKey}\``,
      `${run.counterBefore} -> ${run.counterAfter}`,
      ...checkColumns.map(([key]) =>
        run.checks[key]?.passed ? "PASS" : "FAIL"
      ),
      expectedList,
      unexpectedList,
      run.allPassed ? "PASS" : "FAIL"
    ]
  })

  const lines: string[] = [
    "# Newsletter Weekly Dry-Run Summary",
    "",
    `- **Generated:** ${summary.generatedAt}`,
    `- **Output directory:** \`${summary.outputDir}\``,
    `- **Overall:** ${summary.overallPassed ? "PASS" : "FAIL"}`,
    `- **Final dry-run counter:** ${summary.finalDryRunsRemaining}`,
    `- **Total transport calls:** ${summary.totalTransportCalls}`,
    "",
    `| ${header.join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
    ...rows.map(cells => `| ${cells.join(" | ")} |`),
    "",
    "## Check Details",
    ""
  ]

  for (const run of summary.runs) {
    lines.push(`### Run ${run.runNumber} (\`${run.issueKey}\`)`)
    lines.push("")
    lines.push(
      `- Status: \`${run.status}\` | Items: ${run.itemCount} | Eligible subscribers: ${run.eligibleSubscribers}/${run.totalSubscribers} | Distinct variants: ${run.distinctVariants}`
    )
    for (const [key, title] of checkColumns) {
      const check = run.checks[key]
      lines.push(
        `- **${title}:** ${check?.passed ? "PASS" : "FAIL"} — ${check?.detail ?? "missing"}`
      )
    }
    lines.push("")
  }

  return lines.join("\n")
}

export async function runDryRunHarness(
  options: RunDryRunHarnessOptions = {}
): Promise<DryRunHarnessSummary> {
  const env = options.env ?? process.env
  assertSafeDryRunEnvironment(env)

  const outDir = path.resolve(options.outDir ?? DEFAULT_DRY_RUN_OUT_DIR)
  mkdirSync(outDir, { recursive: true })

  const subscribers = buildDryRunSubscribers()
  const weeks = buildDryRunWeeks()
  const services = createDryRunFixtureServices(weeks)
  const settings = buildDryRunSettings()

  const { store, state } = createInMemoryRunWeeklyIssueStore({
    settings,
    items: [],
    subscribers
  })

  let totalTransportCalls = 0
  const throwingTransport: NewsletterBatchClient = {
    async sendBatch() {
      totalTransportCalls += 1
      throw new Error(
        "Transport must never be called during a newsletter dry run"
      )
    }
  }

  const recipientLinksBuilder = defaultBuildRecipientLinks()
  const runSummaries: DryRunRunSummary[] = []

  for (const week of weeks) {
    for (const existingItem of state.items.values()) {
      if (existingItem.status === "verified") {
        existingItem.status = "published"
      }
    }
    for (const entry of week.items) {
      state.items.set(entry.item.id, { ...entry.item })
    }

    const counterBefore = state.settings?.dryRunIssuesRemaining ?? -1
    const transportBefore = totalTransportCalls

    const result = await runWeeklyIssue({
      store,
      fetch: services.fetch,
      now: () => week.sendDate,
      sendDate: week.sendDate,
      env: {},
      origin: SITE_ORIGIN,
      baseUrl: SITE_ORIGIN,
      renderDigest: renderWeeklyDigest,
      transport: throwingTransport,
      buildRecipientLinks: recipientLinksBuilder,
      getRaceBySlug: services.getRaceBySlug
    })

    const counterAfter = state.settings?.dryRunIssuesRemaining ?? -1
    const runTransportCalls = totalTransportCalls - transportBefore
    const issueKey = `weekly-${week.dateIso}`
    const runDir = path.join(outDir, `run-${week.runNumber}`)
    mkdirSync(runDir, { recursive: true })

    const report = result.dryRunReport
    const subject = report?.subject ?? ""
    const previewText = report?.previewText ?? ""
    const html = report?.html ?? ""
    const text = report?.text ?? ""
    const gateReport = result.gateReport ?? report?.gateReport ?? []

    const htmlUrls = extractAnchorUrls(html)
    const textUrls = extractTextUrls(text)
    const allLinkUrls = [...new Set([...htmlUrls, ...textUrls])]
    const images = extractImages(html)
    const altText = images
      .map(img => img.alt)
      .filter((alt): alt is string => alt !== null)

    const leakFindings = scanNewsletter({
      subject,
      preheader: previewText,
      html,
      text,
      altText,
      linkUrls: allLinkUrls
    })

    const sampleListUnsubscribe = buildListUnsubscribeHeaders(
      `dryrun-unsubscribe-token-run-${week.runNumber}`,
      { siteOrigin: SITE_ORIGIN }
    )

    const expectedDryRunGateFailures = gateReport.filter(
      record => !record.passed && isExpectedDryRunGateFailure(record)
    )
    const unexpectedGateFailures = gateReport.filter(
      record => !record.passed && !isExpectedDryRunGateFailure(record)
    )

    const resolvedItems = week.items
      .map(entry => toWeeklyDigestItem(entry.item))
      .filter((item): item is ResolvedSendItem => item !== null)

    const excludedByStatus: Record<string, number> = {}
    let excludedByFrequency = 0
    const perEligibleSubscriber: Array<{
      subscriberId: string
      email: string
      topicKeys: string[]
      matchedItemCount: number
      variantHash: string
    }> = []

    for (const entry of subscribers) {
      const { subscriber, topicKeys } = entry
      if (subscriber.status !== "active") {
        excludedByStatus[subscriber.status] =
          (excludedByStatus[subscriber.status] ?? 0) + 1
        continue
      }
      if (!subscriber.frequencyWeekly) {
        excludedByFrequency += 1
        continue
      }
      const matched = selectSubscriberItemSlice(resolvedItems, topicKeys)
      perEligibleSubscriber.push({
        subscriberId: subscriber.id,
        email: subscriber.email,
        topicKeys: [...topicKeys],
        matchedItemCount: matched.length,
        variantHash: computeVariantHash({
          issueId: result.issueId ?? issueKey,
          kind: "weekly",
          issueKey,
          itemIds: matched.map(item => item.digestItem.id)
        })
      })
    }

    const expectedBefore = 4 - week.runNumber
    const expectedAfter = 3 - week.runNumber
    const hasExpectedFooterFail = expectedDryRunGateFailures.some(
      record => record.gate === GATE_FOOTER
    )
    const hasExpectedKillSwitchFail = expectedDryRunGateFailures.some(
      record => record.gate === GATE_KILL_SWITCH
    )

    const checks: Record<string, DryRunCheckOutcome> = {
      statusIsDryRun: {
        name: "Status is dry_run",
        passed: result.status === "dry_run",
        detail: `status=${result.status}`
      },
      counterDecremented: {
        name: "Counter decremented",
        passed:
          counterBefore === expectedBefore && counterAfter === expectedAfter,
        detail: `${counterBefore} -> ${counterAfter} (expected ${expectedBefore} -> ${expectedAfter})`
      },
      transportCallCountZero: {
        name: "Transport call count is 0",
        passed: runTransportCalls === 0 && state.sends.length === 0,
        detail: `transportCalls=${runTransportCalls}, nl_sends=${state.sends.length}`
      },
      leakScanClean: {
        name: "Leak scan clean",
        passed: leakFindings.length === 0,
        detail:
          leakFindings.length === 0
            ? "0 findings across subject, preview, html, text, altText and urls"
            : `${leakFindings.length} finding(s): ${leakFindings.map(f => `${f.field}:${f.label}`).join(", ")}`
      },
      linksUtmAndTokenRules: checkLinksAndUtms(htmlUrls, textUrls, issueKey),
      listUnsubscribePresent: checkListUnsubscribeHelper(sampleListUnsubscribe),
      datesMonthFirst: checkDatesMonthFirst(week.sendDate, {
        subject,
        previewText,
        html,
        text
      }),
      noInternalStrings: checkNoInternalStrings(
        {
          subject,
          previewText,
          html,
          text,
          altText,
          linkUrls: allLinkUrls
        },
        leakFindings
      ),
      noTrackingPixel: checkNoTrackingPixel(images),
      allImagesHaveAltText: checkAllImagesHaveAlt(images),
      postalPlaceholderInFooter: {
        name: "Postal placeholder in footer",
        passed:
          html.includes(POSTAL_ADDRESS_PLACEHOLDER) &&
          text.includes(POSTAL_ADDRESS_PLACEHOLDER),
        detail:
          html.includes(POSTAL_ADDRESS_PLACEHOLDER) &&
          text.includes(POSTAL_ADDRESS_PLACEHOLDER)
            ? `${POSTAL_ADDRESS_PLACEHOLDER} present in HTML and text footers`
            : `${POSTAL_ADDRESS_PLACEHOLDER} missing from HTML or text footer`
      },
      expectedVsUnexpectedGateFailures: {
        name: "Expected vs unexpected gate failures",
        passed:
          unexpectedGateFailures.length === 0 &&
          hasExpectedFooterFail &&
          hasExpectedKillSwitchFail,
        detail: `expected=[${expectedDryRunGateFailures.map(g => g.gate).join(", ")}], unexpected=[${unexpectedGateFailures.map(g => g.gate).join(", ")}]`
      }
    }

    const allPassed = Object.values(checks).every(check => check.passed)

    writeFileSync(path.join(runDir, "digest.html"), html, "utf8")
    writeFileSync(path.join(runDir, "digest.txt"), text, "utf8")
    writeFileSync(path.join(runDir, "subject.txt"), `${subject}\n`, "utf8")
    writeFileSync(path.join(runDir, "preview.txt"), `${previewText}\n`, "utf8")
    writeFileSync(
      path.join(runDir, "gate-report.json"),
      JSON.stringify(
        {
          issueId: result.issueId,
          issueKey,
          totalGatesEvaluated: gateReport.length,
          passedGates: gateReport.filter(g => g.passed),
          expectedDryRunFailures: expectedDryRunGateFailures,
          unexpectedFailures: unexpectedGateFailures,
          gates: gateReport
        },
        null,
        2
      ) + "\n",
      "utf8"
    )
    writeFileSync(
      path.join(runDir, "leak-scan.json"),
      JSON.stringify(
        {
          clean: leakFindings.length === 0,
          fieldsScanned: [
            "subject",
            "preheader",
            "html",
            "text",
            "altText",
            "linkUrls"
          ],
          altText,
          linkUrls: allLinkUrls,
          findings: leakFindings
        },
        null,
        2
      ) + "\n",
      "utf8"
    )
    writeFileSync(
      path.join(runDir, "recipients.json"),
      JSON.stringify(
        {
          totalSubscribers: subscribers.length,
          eligibleSubscribers:
            report?.recipientSummary.eligibleSubscribers ?? 0,
          excludedByStatus,
          excludedByFrequency,
          wouldBeCanarySize: report?.recipientSummary.wouldBeCanarySize ?? null,
          distinctVariants: report?.recipientSummary.distinctVariants ?? 0,
          perEligibleSubscriber
        },
        null,
        2
      ) + "\n",
      "utf8"
    )
    writeFileSync(
      path.join(runDir, "settings-counter.json"),
      JSON.stringify(
        {
          dryRunIssuesRemainingBefore: counterBefore,
          dryRunIssuesRemainingAfter: counterAfter,
          sendingEnabled: state.settings?.sendingEnabled ?? false,
          postalAddress: state.settings?.postalAddress ?? ""
        },
        null,
        2
      ) + "\n",
      "utf8"
    )
    writeFileSync(
      path.join(runDir, "metadata.json"),
      JSON.stringify(
        {
          runNumber: week.runNumber,
          dateIso: week.dateIso,
          issueId: result.issueId,
          issueKey,
          status: result.status,
          subject,
          previewText,
          itemCount: week.items.length,
          listUnsubscribeHeaders: sampleListUnsubscribe,
          transportCalls: runTransportCalls,
          settingsCounter: { before: counterBefore, after: counterAfter },
          checks
        },
        null,
        2
      ) + "\n",
      "utf8"
    )

    runSummaries.push({
      runNumber: week.runNumber,
      dateIso: week.dateIso,
      issueKey,
      issueId: result.issueId,
      status: result.status,
      itemCount: week.items.length,
      counterBefore,
      counterAfter,
      transportCalls: runTransportCalls,
      eligibleSubscribers: report?.recipientSummary.eligibleSubscribers ?? 0,
      totalSubscribers: subscribers.length,
      distinctVariants: report?.recipientSummary.distinctVariants ?? 0,
      expectedDryRunGateFailures,
      unexpectedGateFailures,
      checks,
      allPassed,
      outputDir: runDir
    })
  }

  const finalDryRunsRemaining = state.settings?.dryRunIssuesRemaining ?? -1
  const overallPassed =
    runSummaries.length === 3 &&
    runSummaries.every(run => run.allPassed) &&
    finalDryRunsRemaining === 0 &&
    totalTransportCalls === 0

  const summary: DryRunHarnessSummary = {
    generatedAt: new Date().toISOString(),
    outputDir: outDir,
    totalRuns: runSummaries.length,
    finalDryRunsRemaining,
    totalTransportCalls,
    overallPassed,
    runs: runSummaries
  }

  writeFileSync(
    path.join(outDir, "summary.json"),
    JSON.stringify(summary, null, 2) + "\n",
    "utf8"
  )
  writeFileSync(
    path.join(outDir, "summary.md"),
    buildSummaryMarkdown(summary),
    "utf8"
  )

  return summary
}

function isDirectCliExecution(
  metaUrl: string,
  argv1: string | undefined
): boolean {
  if (!argv1) return false
  try {
    return pathToFileURL(path.resolve(argv1)).href === metaUrl
  } catch {
    return false
  }
}

if (isDirectCliExecution(import.meta.url, process.argv[1])) {
  ;(async () => {
    const { outDir } = parseDryRunCliArgs(process.argv.slice(2))
    const summary = await runDryRunHarness({ outDir })
    process.stdout.write(
      [
        `Newsletter dry-run harness: ${summary.overallPassed ? "PASS" : "FAIL"}`,
        `Output directory: ${summary.outputDir}`,
        `Runs completed: ${summary.totalRuns}`,
        `Final dry_run_issues_remaining: ${summary.finalDryRunsRemaining}`,
        `Total transport calls: ${summary.totalTransportCalls}`,
        `Summary JSON: ${path.join(summary.outputDir, "summary.json")}`,
        `Summary Markdown: ${path.join(summary.outputDir, "summary.md")}`
      ].join("\n") + "\n"
    )
    if (!summary.overallPassed) {
      process.exitCode = 1
    }
  })().catch(error => {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`
    )
    process.exitCode = 1
  })
}
