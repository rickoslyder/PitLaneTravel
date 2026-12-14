import { mkdirSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import {
  formatDigestDate,
  renderWeeklyDigest
} from "@/components/emails/newsletter-weekly-digest"
import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES,
  NEWSLETTER_RESEND_DAILY_CAP
} from "@/config/newsletter"
import type {
  SelectNlItem,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import {
  buildObservedFacts,
  collectNewsletterItems,
  confidenceFor,
  type CandidateItem,
  type CircuitGrandstandsSnapshot,
  type RaceSnapshot,
  type ResolvedTicketState,
  type TicketStateResolver
} from "@/lib/newsletter/collect-items"
import {
  computeVariantHash,
  selectSubscriberItemSlice,
  toWeeklyDigestItem,
  type NewsletterBatchClient,
  type PlanCapWarning,
  type ResolvedSendItem
} from "@/lib/newsletter/digest-model"
import {
  EMAIL_UTM_MEDIUM,
  EMAIL_UTM_SOURCE,
  isNewsletterTokenUrl,
  isPitLaneTravelUrl
} from "@/lib/newsletter/email-links"
import { checkSourceFresh } from "@/lib/newsletter/gates/g1-source-fresh"
import type {
  GrandstandRow,
  GrandstandsLookup,
  RaceRow,
  TicketStateLookup
} from "@/lib/newsletter/gates/g5-database-match"
import { GATE_FOOTER } from "@/lib/newsletter/gates/g6-footer"
import { checkConfidence } from "@/lib/newsletter/gates/g7-confidence"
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
import { slugify } from "@/lib/series"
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

export interface DryRunDataSnapshot {
  races: RaceSnapshot[]
  circuits: CircuitGrandstandsSnapshot[]
  tickets: Record<string, ResolvedTicketState>
}

export interface DryRunSourceEnrichment {
  officialSourceUrl?: string | null
  secondarySourceUrl?: string | null
  sourceText?: string
  secondarySourceText?: string
  hoursBefore?: number
}

export interface DryRunWeekSnapshotFixture {
  runNumber: number
  dateIso: (typeof DRY_RUN_THURSDAYS)[number]
  sendDate: Date
  before: DryRunDataSnapshot
  after: DryRunDataSnapshot
  sourceEnrichments: Record<string, DryRunSourceEnrichment>
}

export interface DryRunHeldItemSummary {
  id: string
  changeType: string
  confidence: string
  headline: string
  reason: string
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
  itemsCollected: number
  itemsHeld: DryRunHeldItemSummary[]
  itemsInIssue: number
  itemCount: number
  allIssueItemsFromCollector: boolean
  counterBefore: number
  counterAfter: number
  transportCalls: number
  eligibleSubscribers: number
  totalSubscribers: number
  distinctVariants: number
  expectedDryRunGateFailures: GateResultRecord[]
  unexpectedGateFailures: GateResultRecord[]
  planWarnings: PlanCapWarning[]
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
  allIssueItemsFromCollector: boolean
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
    dailySendCap: NEWSLETTER_RESEND_DAILY_CAP,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: NEWSLETTER_POSTAL_ADDRESS,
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

export function candidateIdentity(candidate: {
  raceKey: string | null
  circuitKey: string | null
  factKey: string
}): string {
  const scope = candidate.raceKey ?? candidate.circuitKey ?? ""
  return `${scope}:${candidate.factKey}`
}

export function makeTicketResolver(
  tickets: Record<string, ResolvedTicketState>
): TicketStateResolver {
  return slug =>
    tickets[slug] ?? {
      status: null,
      onSaleSourceUrl: null,
      onSaleDate: null
    }
}

function makeRaceSnapshot(
  slug: string,
  name: string,
  seriesSlug: string,
  circuitName: string,
  date: string,
  weekendStart: string,
  weekendEnd: string,
  overrides: Partial<RaceSnapshot> = {}
): RaceSnapshot {
  return {
    slug,
    name,
    status: "upcoming",
    date,
    weekendStart,
    weekendEnd,
    cancellationReason: null,
    seriesSlug,
    circuitName,
    timezoneId: null,
    ...overrides
  }
}

function ticketState(
  status: string,
  onSaleSourceUrl: string | null = null,
  onSaleDate: string | null = null
): ResolvedTicketState {
  return { status, onSaleSourceUrl, onSaleDate }
}

export function buildDryRunWeeks(): DryRunWeekSnapshotFixture[] {
  const week1Date = new Date("2026-12-17T15:00:00.000Z")
  const week2Date = new Date("2026-12-24T15:00:00.000Z")
  const week3Date = new Date("2026-12-31T15:00:00.000Z")

  const baseRaces: RaceSnapshot[] = [
    makeRaceSnapshot(
      "belgian-grand-prix-2027-f1-2027",
      "Belgian Grand Prix 2027",
      "f1",
      "Circuit de Spa-Francorchamps",
      "2027-07-25T13:00:00.000Z",
      "2027-07-23T09:00:00.000Z",
      "2027-07-25T17:00:00.000Z"
    ),
    makeRaceSnapshot(
      "italian-grand-prix-2027-f1-2027",
      "Italian Grand Prix 2027",
      "f1",
      "Autodromo Nazionale Monza",
      "2027-09-05T13:00:00.000Z",
      "2027-09-03T09:00:00.000Z",
      "2027-09-05T17:00:00.000Z"
    ),
    makeRaceSnapshot(
      "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
      "Dutch TT 2027",
      "motogp",
      "TT Circuit Assen",
      "2027-06-20T12:00:00.000Z",
      "2027-06-18T08:00:00.000Z",
      "2027-06-20T16:00:00.000Z"
    ),
    makeRaceSnapshot(
      "24-hours-of-le-mans-2027-wec-2027",
      "24 Hours of Le Mans 2027",
      "wec",
      "Circuit de la Sarthe",
      "2027-06-12T14:00:00.000Z",
      "2027-06-09T09:00:00.000Z",
      "2027-06-13T16:00:00.000Z"
    ),
    makeRaceSnapshot(
      "111th-running-of-the-indianapolis-500-2027-indycar-2027",
      "Indianapolis 500 2027",
      "indycar",
      "Indianapolis Motor Speedway",
      "2027-05-30T16:45:00.000Z",
      "2027-05-28T12:00:00.000Z",
      "2027-05-30T21:00:00.000Z"
    ),
    makeRaceSnapshot(
      "madrid-e-prix-2027-race-2-formula-e-2027",
      "Madrid E-Prix 2027 Race 2",
      "formula-e",
      "Circuito del Jarama",
      "2027-04-18T13:00:00.000Z",
      "2027-04-17T08:00:00.000Z",
      "2027-04-18T17:00:00.000Z"
    ),
    makeRaceSnapshot(
      "monaco-grand-prix-2027-f1-2027",
      "Monaco Grand Prix 2027",
      "f1",
      "Circuit de Monaco",
      "2027-06-06T13:00:00.000Z",
      "2027-06-04T09:00:00.000Z",
      "2027-06-06T17:00:00.000Z"
    ),
    makeRaceSnapshot(
      "grand-prix-of-italy-2027-motogp-2027",
      "Italian MotoGP 2027",
      "motogp",
      "Autodromo Internazionale del Mugello",
      "2027-05-30T12:00:00.000Z",
      "2027-05-28T08:00:00.000Z",
      "2027-05-30T16:00:00.000Z"
    ),
    makeRaceSnapshot(
      "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
      "6 Hours of Spa-Francorchamps 2027",
      "wec",
      "Circuit de Spa-Francorchamps",
      "2027-05-01T12:00:00.000Z",
      "2027-04-29T09:00:00.000Z",
      "2027-05-01T19:00:00.000Z"
    ),
    makeRaceSnapshot(
      "berlin-e-prix-2027-race-1-formula-e-2027",
      "Berlin E-Prix 2027 Race 1",
      "formula-e",
      "Tempelhof Airport Street Circuit",
      "2027-05-08T13:00:00.000Z",
      "2027-05-08T08:00:00.000Z",
      "2027-05-09T17:00:00.000Z"
    ),
    makeRaceSnapshot(
      "grand-prix-of-spain-2027-motogp-2027",
      "Spanish MotoGP 2027",
      "motogp",
      "Circuito de Jerez Angel Nieto",
      "2027-04-25T12:00:00.000Z",
      "2027-04-23T08:00:00.000Z",
      "2027-04-25T16:00:00.000Z"
    ),
    makeRaceSnapshot(
      "united-states-grand-prix-2027-f1-2027",
      "United States Grand Prix 2027",
      "f1",
      "Circuit of The Americas",
      "2027-10-24T19:00:00.000Z",
      "2027-10-22T14:00:00.000Z",
      "2027-10-24T23:00:00.000Z"
    ),
    makeRaceSnapshot(
      "japanese-grand-prix-2027-f1-2027",
      "Japanese Grand Prix 2027",
      "f1",
      "Suzuka International Racing Course",
      "2027-03-28T05:00:00.000Z",
      "2027-03-26T02:00:00.000Z",
      "2027-03-28T09:00:00.000Z"
    ),
    makeRaceSnapshot(
      "6-hours-of-fuji-2027-wec-2027",
      "6 Hours of Fuji 2027",
      "wec",
      "Fuji Speedway",
      "2027-09-26T02:00:00.000Z",
      "2027-09-24T01:00:00.000Z",
      "2027-09-26T10:00:00.000Z"
    ),
    makeRaceSnapshot(
      "grand-prix-at-road-america-2027-indycar-2027",
      "Road America 2027",
      "indycar",
      "Road America",
      "2027-06-20T17:00:00.000Z",
      "2027-06-18T13:00:00.000Z",
      "2027-06-20T21:00:00.000Z"
    ),
    makeRaceSnapshot(
      "tokyo-e-prix-2027-race-1-formula-e-2027",
      "Tokyo E-Prix 2027 Race 1",
      "formula-e",
      "Tokyo Street Circuit",
      "2027-07-17T06:00:00.000Z",
      "2027-07-17T01:00:00.000Z",
      "2027-07-18T09:00:00.000Z"
    ),
    makeRaceSnapshot(
      "abu-dhabi-grand-prix-2027-f1-2027",
      "Abu Dhabi Grand Prix 2027",
      "f1",
      "Yas Marina Circuit",
      "2027-12-05T13:00:00.000Z",
      "2027-12-03T09:00:00.000Z",
      "2027-12-05T17:00:00.000Z"
    ),
    makeRaceSnapshot(
      "grand-prix-of-portland-2027-indycar-2027",
      "Grand Prix of Portland 2027",
      "indycar",
      "Portland International Raceway",
      "2027-08-22T19:00:00.000Z",
      "2027-08-20T15:00:00.000Z",
      "2027-08-22T23:00:00.000Z"
    )
  ]

  const baseCircuits: CircuitGrandstandsSnapshot[] = [
    {
      circuitName: "Silverstone Circuit",
      seriesSlug: "f1",
      grandstands: [
        { name: "Becketts Grandstand", slug: "becketts-grandstand" },
        { name: "Hamilton Straight", slug: "hamilton-straight" }
      ]
    },
    {
      circuitName: "Streets of Long Beach",
      seriesSlug: "indycar",
      grandstands: [
        { name: "Grandstand 16", slug: "grandstand-16" },
        { name: "Grandstand 24", slug: "grandstand-24" }
      ]
    },
    {
      circuitName: "Sachsenring",
      seriesSlug: "motogp",
      grandstands: [
        { name: "Main Straight Stand", slug: "main-straight-stand" },
        { name: "Omega Curve Stand", slug: "omega-curve-stand" }
      ]
    }
  ]

  const baseTickets: Record<string, ResolvedTicketState> = {
    "belgian-grand-prix-2027-f1-2027": ticketState("coming_soon"),
    "24-hours-of-le-mans-2027-wec-2027": ticketState(
      "on_sale",
      "https://official.example.test/lemans/2027-tickets",
      "2026-11-15"
    ),
    "111th-running-of-the-indianapolis-500-2027-indycar-2027":
      ticketState("coming_soon"),
    "monaco-grand-prix-2027-f1-2027": ticketState("coming_soon"),
    "grand-prix-of-italy-2027-motogp-2027": ticketState("coming_soon"),
    "grand-prix-of-spain-2027-motogp-2027": ticketState(
      "on_sale",
      "https://official.example.test/jerez/2027-tickets",
      "2026-11-20"
    ),
    "united-states-grand-prix-2027-f1-2027": ticketState("coming_soon"),
    "japanese-grand-prix-2027-f1-2027": ticketState("coming_soon"),
    "6-hours-of-fuji-2027-wec-2027": ticketState("coming_soon"),
    "grand-prix-at-road-america-2027-indycar-2027": ticketState(
      "on_sale",
      "https://official.example.test/road-america/2027-tickets",
      "2026-11-10"
    ),
    "abu-dhabi-grand-prix-2027-f1-2027": ticketState("coming_soon")
  }

  const cloneSnapshot = (snapshot: DryRunDataSnapshot): DryRunDataSnapshot => ({
    races: snapshot.races.map(race => ({ ...race })),
    circuits: snapshot.circuits.map(circuit => ({
      ...circuit,
      grandstands: circuit.grandstands.map(stand => ({ ...stand }))
    })),
    tickets: Object.fromEntries(
      Object.entries(snapshot.tickets).map(([slug, state]) => [
        slug,
        { ...state }
      ])
    )
  })

  const updateRace = (
    snapshot: DryRunDataSnapshot,
    slug: string,
    patch: Partial<RaceSnapshot>
  ) => {
    const target = snapshot.races.find(race => race.slug === slug)
    if (!target) throw new Error(`Unknown fixture race slug: ${slug}`)
    Object.assign(target, patch)
  }

  const addGrandstand = (
    snapshot: DryRunDataSnapshot,
    circuitName: string,
    stand: GrandstandRow
  ) => {
    const target = snapshot.circuits.find(
      circuit => circuit.circuitName === circuitName
    )
    if (!target) throw new Error(`Unknown fixture circuit: ${circuitName}`)
    target.grandstands.push({ ...stand })
  }

  const initial: DryRunDataSnapshot = {
    races: baseRaces,
    circuits: baseCircuits,
    tickets: baseTickets
  }

  // Week 1 after-snapshot: 6 verified collector items across all 5 series + 1 medium-confidence held move.
  const week1After = cloneSnapshot(initial)
  week1After.tickets["belgian-grand-prix-2027-f1-2027"] = ticketState(
    "on_sale",
    "https://official.example.test/spa/2027-tickets",
    "2026-12-16"
  )
  addGrandstand(week1After, "Silverstone Circuit", {
    name: "Club Corner Canopy",
    slug: "club-corner-canopy"
  })
  updateRace(
    week1After,
    "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
    {
      date: "2027-06-27T12:00:00.000Z",
      weekendStart: "2027-06-25T08:00:00.000Z",
      weekendEnd: "2027-06-27T16:00:00.000Z"
    }
  )
  week1After.tickets["24-hours-of-le-mans-2027-wec-2027"] = ticketState(
    "sold_out",
    "https://official.example.test/lemans/2027-sold-out",
    "2026-12-16"
  )
  week1After.tickets[
    "111th-running-of-the-indianapolis-500-2027-indycar-2027"
  ] = ticketState(
    "on_sale",
    "https://official.example.test/ims/2027-tickets",
    "2026-12-15"
  )
  updateRace(week1After, "madrid-e-prix-2027-race-2-formula-e-2027", {
    status: "cancelled",
    cancellationReason: "Calendar condensed to single-race format."
  })
  // Medium-confidence held candidate: primary source only, no secondary source.
  updateRace(week1After, "italian-grand-prix-2027-f1-2027", {
    date: "2027-09-12T13:00:00.000Z",
    weekendStart: "2027-09-10T09:00:00.000Z",
    weekendEnd: "2027-09-12T17:00:00.000Z"
  })

  // Week 2 after-snapshot: 6 verified collector items across all 5 series + 1 low-confidence held on-sale.
  const week2After = cloneSnapshot(week1After)
  week2After.tickets["monaco-grand-prix-2027-f1-2027"] = ticketState(
    "on_sale",
    "https://official.example.test/monaco/2027-tickets",
    "2026-12-22"
  )
  week2After.tickets["grand-prix-of-italy-2027-motogp-2027"] = ticketState(
    "on_sale",
    "https://official.example.test/mugello/2027-tickets",
    "2026-12-21"
  )
  updateRace(
    week2After,
    "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
    {
      date: "2027-05-08T12:00:00.000Z",
      weekendStart: "2027-05-06T09:00:00.000Z",
      weekendEnd: "2027-05-08T19:00:00.000Z"
    }
  )
  addGrandstand(week2After, "Streets of Long Beach", {
    name: "Grandstand 18 Shaded",
    slug: "grandstand-18-shaded"
  })
  updateRace(week2After, "berlin-e-prix-2027-race-1-formula-e-2027", {
    date: "2027-05-15T13:00:00.000Z",
    weekendStart: "2027-05-15T08:00:00.000Z",
    weekendEnd: "2027-05-16T17:00:00.000Z"
  })
  week2After.tickets["grand-prix-of-spain-2027-motogp-2027"] = ticketState(
    "sold_out",
    "https://official.example.test/jerez/2027-sold-out",
    "2026-12-23"
  )
  // Low-confidence held candidate: ticket went on_sale with no official source URL.
  week2After.tickets["united-states-grand-prix-2027-f1-2027"] = ticketState(
    "on_sale",
    null,
    "2026-12-23"
  )

  // Week 3 after-snapshot: 6 verified collector items across all 5 series + 1 medium-confidence held cancellation.
  const week3After = cloneSnapshot(week2After)
  week3After.tickets["japanese-grand-prix-2027-f1-2027"] = ticketState(
    "on_sale",
    "https://official.example.test/suzuka/2027-tickets",
    "2026-12-29"
  )
  addGrandstand(week3After, "Sachsenring", {
    name: "Turn 4 Waterfall Upper",
    slug: "turn-4-waterfall-upper"
  })
  week3After.tickets["6-hours-of-fuji-2027-wec-2027"] = ticketState(
    "on_sale",
    "https://official.example.test/fuji/2027-wec-tickets",
    "2026-12-28"
  )
  week3After.tickets["grand-prix-at-road-america-2027-indycar-2027"] =
    ticketState(
      "sold_out",
      "https://official.example.test/road-america/2027-sold-out",
      "2026-12-30"
    )
  updateRace(week3After, "tokyo-e-prix-2027-race-1-formula-e-2027", {
    date: "2027-07-24T06:00:00.000Z",
    weekendStart: "2027-07-24T01:00:00.000Z",
    weekendEnd: "2027-07-25T09:00:00.000Z"
  })
  week3After.tickets["abu-dhabi-grand-prix-2027-f1-2027"] = ticketState(
    "on_sale",
    "https://official.example.test/yas-marina/2027-tickets",
    "2026-12-30"
  )
  // Medium-confidence held candidate: cancellation with primary source only, no secondary source.
  updateRace(week3After, "grand-prix-of-portland-2027-indycar-2027", {
    status: "cancelled",
    cancellationReason: "Track resurfacing schedule conflict."
  })

  return [
    {
      runNumber: 1,
      dateIso: DRY_RUN_THURSDAYS[0],
      sendDate: week1Date,
      before: cloneSnapshot(initial),
      after: week1After,
      sourceEnrichments: {
        "race:belgian-grand-prix-2027-f1-2027:ticket_status": {
          sourceText: "Belgian Grand Prix 2027 tickets are on_sale.",
          hoursBefore: 4
        },
        "silverstone-circuit:grandstands": {
          officialSourceUrl:
            "https://official.example.test/silverstone/2027-grandstands",
          sourceText:
            "Silverstone 2027 grandstands: Becketts Grandstand (becketts-grandstand), Club Corner Canopy (club-corner-canopy), Hamilton Straight (hamilton-straight).",
          hoursBefore: 5
        },
        "race:grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027:date": {
          officialSourceUrl:
            "https://official.example.test/motogp/assen-2027-date",
          secondarySourceUrl:
            "https://promoter.example.test/tt-assen/2027-calendar",
          sourceText:
            "Dutch TT 2027 runs 2027-06-25 through 2027-06-27 with Sunday race on 2027-06-27.",
          secondarySourceText:
            "TT Circuit Assen confirms 2027-06-25 to 2027-06-27 and race day 2027-06-27.",
          hoursBefore: 6
        },
        "race:24-hours-of-le-mans-2027-wec-2027:ticket_status": {
          sourceText: "24 Hours of Le Mans 2027 public tickets are sold_out.",
          hoursBefore: 7
        },
        "race:111th-running-of-the-indianapolis-500-2027-indycar-2027:ticket_status":
          {
            sourceText: "Indianapolis 500 2027 grandstand seats are on_sale.",
            hoursBefore: 8
          },
        "race:madrid-e-prix-2027-race-2-formula-e-2027:race_status": {
          officialSourceUrl:
            "https://official.example.test/formula-e/madrid-2027-update",
          secondarySourceUrl:
            "https://promoter.example.test/jarama/2027-doubleheader-update",
          sourceText:
            "Madrid E-Prix 2027 Race 2 is cancelled. Calendar condensed to single-race format.",
          secondarySourceText:
            "Jarama confirms Race 2 is cancelled. Calendar condensed to single-race format.",
          hoursBefore: 9
        },
        // Medium confidence: primary source only (no secondary source for date move).
        "race:italian-grand-prix-2027-f1-2027:date": {
          officialSourceUrl:
            "https://official.example.test/monza/2027-provisional-date",
          sourceText:
            "Provisional Monza dates listed as 2027-09-10 to 2027-09-12 with race day 2027-09-12.",
          hoursBefore: 3
        }
      }
    },
    {
      runNumber: 2,
      dateIso: DRY_RUN_THURSDAYS[1],
      sendDate: week2Date,
      before: cloneSnapshot(week1After),
      after: week2After,
      sourceEnrichments: {
        "race:monaco-grand-prix-2027-f1-2027:ticket_status": {
          sourceText: "Monaco Grand Prix 2027 weekend passes are on_sale.",
          hoursBefore: 3
        },
        "race:grand-prix-of-italy-2027-motogp-2027:ticket_status": {
          sourceText: "Italian MotoGP 2027 Mugello tickets are on_sale.",
          hoursBefore: 4
        },
        "race:totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027:date": {
          officialSourceUrl:
            "https://official.example.test/wec/spa-2027-calendar",
          secondarySourceUrl:
            "https://promoter.example.test/spa/2027-wec-announcement",
          sourceText:
            "6 Hours of Spa-Francorchamps 2027 runs 2027-05-06 to 2027-05-08 with race day 2027-05-08.",
          secondarySourceText:
            "Spa-Francorchamps confirms 2027-05-06 to 2027-05-08 and race day 2027-05-08.",
          hoursBefore: 5
        },
        "streets-of-long-beach:grandstands": {
          officialSourceUrl:
            "https://official.example.test/long-beach/2027-grandstands",
          sourceText:
            "Long Beach grandstands: Grandstand 16 (grandstand-16), Grandstand 18 Shaded (grandstand-18-shaded), Grandstand 24 (grandstand-24).",
          hoursBefore: 6
        },
        "race:berlin-e-prix-2027-race-1-formula-e-2027:date": {
          officialSourceUrl:
            "https://official.example.test/formula-e/berlin-2027",
          secondarySourceUrl:
            "https://promoter.example.test/tempelhof/2027-schedule",
          sourceText:
            "Berlin E-Prix 2027 runs 2027-05-15 to 2027-05-16 with Race 1 on 2027-05-15.",
          secondarySourceText:
            "Tempelhof promoter confirms 2027-05-15 to 2027-05-16 with Race 1 on 2027-05-15.",
          hoursBefore: 7
        },
        "race:grand-prix-of-spain-2027-motogp-2027:ticket_status": {
          sourceText: "Spanish MotoGP 2027 allocation is now sold_out.",
          hoursBefore: 8
        }
        // No enrichment for united-states-grand-prix-2027-f1-2027:ticket_status -> stays low confidence and is held.
      }
    },
    {
      runNumber: 3,
      dateIso: DRY_RUN_THURSDAYS[2],
      sendDate: week3Date,
      before: cloneSnapshot(week2After),
      after: week3After,
      sourceEnrichments: {
        "race:japanese-grand-prix-2027-f1-2027:ticket_status": {
          sourceText: "Japanese Grand Prix 2027 Suzuka seats are on_sale.",
          hoursBefore: 3
        },
        "sachsenring:grandstands": {
          officialSourceUrl:
            "https://official.example.test/sachsenring/2027-grandstands",
          sourceText:
            "Sachsenring grandstands: Main Straight Stand (main-straight-stand), Omega Curve Stand (omega-curve-stand), Turn 4 Waterfall Upper (turn-4-waterfall-upper).",
          hoursBefore: 4
        },
        "race:6-hours-of-fuji-2027-wec-2027:ticket_status": {
          sourceText: "6 Hours of Fuji 2027 grandstand passes are on_sale.",
          hoursBefore: 5
        },
        "race:grand-prix-at-road-america-2027-indycar-2027:ticket_status": {
          sourceText: "Road America 2027 camping allocation is sold_out.",
          hoursBefore: 6
        },
        "race:tokyo-e-prix-2027-race-1-formula-e-2027:date": {
          officialSourceUrl:
            "https://official.example.test/formula-e/tokyo-2027",
          secondarySourceUrl:
            "https://promoter.example.test/tokyo-eprix/2027-date",
          sourceText:
            "Tokyo E-Prix 2027 runs 2027-07-24 to 2027-07-25 with Race 1 on 2027-07-24.",
          secondarySourceText:
            "Tokyo waterfront promoter confirms 2027-07-24 to 2027-07-25 and Race 1 on 2027-07-24.",
          hoursBefore: 7
        },
        "race:abu-dhabi-grand-prix-2027-f1-2027:ticket_status": {
          sourceText: "Abu Dhabi Grand Prix 2027 terrace passes are on_sale.",
          hoursBefore: 8
        },
        // Medium confidence: cancellation with primary source only (no secondary source).
        "race:grand-prix-of-portland-2027-indycar-2027:race_status": {
          officialSourceUrl:
            "https://official.example.test/indycar/portland-2027-notice",
          sourceText:
            "Grand Prix of Portland 2027 status is cancelled. Track resurfacing schedule conflict.",
          hoursBefore: 2
        }
      }
    }
  ]
}

function buildLivePageHtml(jsonLd: Record<string, unknown>): string {
  return `<!doctype html><html lang="en"><head><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head><body><h1>${String(jsonLd.name ?? "PitLane Travel")}</h1></body></html>`
}

function raceSnapshotToRow(race: RaceSnapshot): RaceRow {
  return {
    slug: race.slug,
    status: race.status,
    date: race.date ? new Date(race.date) : null,
    weekendStart: race.weekendStart ? new Date(race.weekendStart) : null,
    weekendEnd: race.weekendEnd ? new Date(race.weekendEnd) : null,
    round: null,
    cancellationReason: race.cancellationReason
  }
}

export interface DryRunFixtureServices {
  fetch: FetchLike
  getRaceBySlug: (slug: string) => Promise<RaceRow | null>
  getTicketStateBySlug: TicketStateLookup
  getGrandstandsByCircuitSlug: GrandstandsLookup
}

export function createDryRunWeekServices(
  week: DryRunWeekSnapshotFixture
): DryRunFixtureServices {
  const responses = new Map<string, { body: string; contentType: string }>()
  const races = new Map<string, RaceRow>()
  const grandstandsByCircuit = new Map<string, GrandstandRow[]>()

  responses.set(`${SITE_ORIGIN}/`, {
    body: "<!doctype html><html><body>PitLane Travel</body></html>",
    contentType: "text/html; charset=utf-8"
  })
  responses.set(`${SITE_ORIGIN}/privacy`, {
    body: "<!doctype html><html><body>Privacy Policy</body></html>",
    contentType: "text/html; charset=utf-8"
  })

  for (const race of week.after.races) {
    if (!race.slug) continue
    races.set(race.slug, raceSnapshotToRow(race))
    const ticket = week.after.tickets[race.slug]
    const jsonLd: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      name: race.name,
      startDate: race.date,
      endDate: race.weekendEnd,
      eventStatus:
        race.status === "cancelled"
          ? "https://schema.org/EventCancelled"
          : "https://schema.org/EventScheduled",
      ...(ticket?.status ? { ticket_status: ticket.status } : {})
    }
    responses.set(`${SITE_ORIGIN}/races/${race.slug}`, {
      body: buildLivePageHtml(jsonLd),
      contentType: "text/html; charset=utf-8"
    })
  }

  for (const circuit of week.after.circuits) {
    const circuitSlug = slugify(circuit.circuitName)
    const sorted = [...circuit.grandstands].sort((a, b) =>
      a.slug.localeCompare(b.slug)
    )
    grandstandsByCircuit.set(circuitSlug, sorted)
    responses.set(`${SITE_ORIGIN}/circuits/${circuitSlug}/grandstands`, {
      body: buildLivePageHtml({
        "@context": "https://schema.org",
        "@type": "Place",
        name: circuit.circuitName,
        grandstands: sorted
      }),
      contentType: "text/html; charset=utf-8"
    })
  }

  for (const [identity, enrichment] of Object.entries(week.sourceEnrichments)) {
    const [scope] = identity.split(":")
    let officialUrl = enrichment.officialSourceUrl ?? null
    if (!officialUrl && identity.startsWith("race:")) {
      const slug = identity.slice("race:".length).split(":")[0]
      officialUrl = week.after.tickets[slug]?.onSaleSourceUrl ?? null
    }
    if (officialUrl && enrichment.sourceText) {
      responses.set(officialUrl, {
        body: enrichment.sourceText,
        contentType: "text/plain; charset=utf-8"
      })
    }
    if (enrichment.secondarySourceUrl && enrichment.secondarySourceText) {
      responses.set(enrichment.secondarySourceUrl, {
        body: enrichment.secondarySourceText,
        contentType: "text/plain; charset=utf-8"
      })
    }
    void scope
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

  const getTicketStateBySlug: TicketStateLookup = makeTicketResolver(
    week.after.tickets
  )

  const getGrandstandsByCircuitSlug: GrandstandsLookup = async circuitSlug => {
    const found = grandstandsByCircuit.get(circuitSlug)
    return found ? found.map(stand => ({ ...stand })) : null
  }

  return {
    fetch: fixtureFetch,
    getRaceBySlug,
    getTicketStateBySlug,
    getGrandstandsByCircuitSlug
  }
}

export interface CollectedWeekItemsResult {
  collected: CandidateItem[]
  verifiedItems: SelectNlItem[]
  heldItems: DryRunHeldItemSummary[]
  allItems: SelectNlItem[]
}

/**
 * Run the real collector (`collectNewsletterItems`) over a week's before/after
 * snapshots, then promote each candidate through gate 7 (confidence) and gate 1
 * (fresh official/secondary sources) to `verified` or `held`.
 */
export async function collectAndVerifyWeekItems(
  week: DryRunWeekSnapshotFixture,
  services: DryRunFixtureServices
): Promise<CollectedWeekItemsResult> {
  const prior = buildObservedFacts(
    week.before.races,
    week.before.circuits,
    makeTicketResolver(week.before.tickets)
  )

  const { candidates } = collectNewsletterItems({
    races: week.after.races,
    circuits: week.after.circuits,
    prior,
    resolveTicket: makeTicketResolver(week.after.tickets)
  })

  const verifiedItems: SelectNlItem[] = []
  const heldItems: DryRunHeldItemSummary[] = []
  const allItems: SelectNlItem[] = []

  for (let idx = 0; idx < candidates.length; idx += 1) {
    const candidate = candidates[idx]
    const identity = candidateIdentity(candidate)
    const enrichment = week.sourceEnrichments[identity]
    const officialSourceUrl =
      candidate.officialSourceUrl ?? enrichment?.officialSourceUrl ?? null
    const secondarySourceUrl =
      candidate.secondarySourceUrl ?? enrichment?.secondarySourceUrl ?? null
    const confidence = confidenceFor(
      candidate.changeType,
      officialSourceUrl,
      secondarySourceUrl
    )
    const hoursBefore = enrichment?.hoursBefore ?? 4
    const checkedAt = new Date(
      week.sendDate.getTime() - hoursBefore * 3_600_000
    )

    const itemId = `wk${week.runNumber}-col-${String(idx + 1).padStart(2, "0")}`
    const item: SelectNlItem = {
      id: itemId,
      changeType: candidate.changeType,
      seriesKey: candidate.seriesKey,
      circuitKey: candidate.circuitKey,
      raceKey: candidate.raceKey,
      headline: candidate.headline,
      body: candidate.body,
      factKey: candidate.factKey,
      factValue: candidate.factValue,
      pagePath: candidate.pagePath,
      officialSourceUrl,
      secondarySourceUrl,
      sourceCheckedAt: checkedAt,
      confidence,
      status: "candidate",
      holdReason: null,
      createdAt: checkedAt,
      updatedAt: checkedAt
    }

    const g7 = checkConfidence(item)
    const g1 = g7.passed
      ? await checkSourceFresh(item, {
          fetch: services.fetch,
          now: () => week.sendDate
        })
      : null

    if (g7.passed && g1?.passed) {
      item.status = "verified"
      item.holdReason = null
      verifiedItems.push(item)
    } else {
      const reason =
        (!g7.passed ? g7.holdReason : g1?.holdReason) ??
        "candidate failed pre-issue verification"
      item.status = "held"
      item.holdReason = reason
      heldItems.push({
        id: item.id,
        changeType: item.changeType,
        confidence: item.confidence,
        headline: item.headline ?? identity,
        reason
      })
    }

    allItems.push(item)
  }

  return {
    collected: candidates,
    verifiedItems,
    heldItems,
    allItems
  }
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
  if (record.gate === GATE_KILL_SWITCH) {
    return (
      record.detail.sendingEnabled === false &&
      record.detail.paused !== true &&
      (typeof record.detail.dailySendCap !== "number" ||
        typeof record.detail.sentToday !== "number" ||
        record.detail.sentToday < record.detail.dailySendCap) &&
      (typeof record.detail.monthlySendCap !== "number" ||
        typeof record.detail.sentThisMonth !== "number" ||
        record.detail.sentThisMonth < record.detail.monthlySendCap)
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

function formatHeldItemsLine(
  heldItems: readonly DryRunHeldItemSummary[]
): string {
  if (heldItems.length === 0) return "0"
  return `${heldItems.length} (${heldItems
    .map(item => `${item.headline} [${item.confidence}]: ${item.reason}`)
    .join("; ")})`
}

function buildSummaryMarkdown(summary: DryRunHarnessSummary): string {
  const checkColumns: Array<[string, string]> = [
    ["statusIsDryRun", "Status `dry_run`"],
    ["counterDecremented", "Counter decremented"],
    ["transportCallCountZero", "Transport = 0"],
    ["allIssueItemsFromCollector", "Collector provenance"],
    ["holdPathExercised", "Hold path exercised"],
    ["leakScanClean", "Leak scan"],
    ["linksUtmAndTokenRules", "UTM & token links"],
    ["listUnsubscribePresent", "List-Unsubscribe"],
    ["datesMonthFirst", "Month-first dates"],
    ["noInternalStrings", "No internal strings"],
    ["noTrackingPixel", "No tracking pixel"],
    ["allImagesHaveAltText", "Image alt text"],
    ["postalAddressInFooter", "Postal address"],
    ["expectedVsUnexpectedGateFailures", "Expected vs unexpected gates"]
  ]

  const header = [
    "Run",
    "Issue Key",
    "Collected / Held / In Issue",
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
      `${run.itemsCollected} / ${run.itemsHeld.length} / ${run.itemsInIssue}`,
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
    `- **Collector provenance:** ${
      summary.allIssueItemsFromCollector
        ? "Every issue item across all runs came from real collector output (`lib/newsletter/collect-items.ts`)."
        : "One or more issue items did not originate from collector output."
    }`,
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
    lines.push(`- **Items collected:** ${run.itemsCollected}`)
    lines.push(`- **Items held:** ${formatHeldItemsLine(run.itemsHeld)}`)
    lines.push(`- **Items in the issue:** ${run.itemsInIssue}`)
    lines.push(
      `- **Collector provenance:** ${
        run.allIssueItemsFromCollector
          ? "Every issue item came from collector output."
          : "Not all issue items came from collector output."
      }`
    )
    lines.push(
      `- Status: \`${run.status}\` | Eligible subscribers: ${run.eligibleSubscribers}/${run.totalSubscribers} | Distinct variants: ${run.distinctVariants}`
    )
    if (run.planWarnings.length > 0) {
      lines.push(
        `- **Plan cap warnings:** ${run.planWarnings.map(w => w.message).join("; ")}`
      )
    }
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

    const services = createDryRunWeekServices(week)
    const { collected, verifiedItems, heldItems, allItems } =
      await collectAndVerifyWeekItems(week, services)

    const collectedItemIds = new Set(allItems.map(item => item.id))
    for (const item of allItems) {
      state.items.set(item.id, { ...item })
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
      getRaceBySlug: services.getRaceBySlug,
      getTicketStateBySlug: services.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: services.getGrandstandsByCircuitSlug
    })

    const counterAfter = state.settings?.dryRunIssuesRemaining ?? -1
    const runTransportCalls = totalTransportCalls - transportBefore
    const issueKey = `weekly-${week.dateIso}`
    const runDir = path.join(outDir, `run-${week.runNumber}`)
    mkdirSync(runDir, { recursive: true })

    const linkedItemIds = result.issueId
      ? (state.issueItems.get(result.issueId) ?? [])
      : []
    const allIssueItemsFromCollector =
      linkedItemIds.length > 0 &&
      linkedItemIds.every(id => collectedItemIds.has(id)) &&
      linkedItemIds.every(id => state.items.get(id)?.status === "verified")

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

    const resolvedItems = verifiedItems
      .map(item => toWeeklyDigestItem(item))
      .filter((item): item is ResolvedSendItem => item !== null)

    const excludedByStatus: Record<string, number> = {}
    let excludedByFrequency = 0
    const perEligibleSubscriber: Array<{
      subscriberId: string
      email: string
      topicKeys: string[]
      matchedItemCount: number
      variantHash: string | null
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
        variantHash:
          matched.length > 0
            ? computeVariantHash({
                issueId: result.issueId ?? issueKey,
                kind: "weekly",
                issueKey,
                itemIds: matched.map(item => item.digestItem.id)
              })
            : null
      })
    }

    const expectedBefore = 4 - week.runNumber
    const expectedAfter = 3 - week.runNumber
    const footerGatePassed = gateReport.some(
      record => record.gate === GATE_FOOTER && record.passed
    )
    const hasExpectedKillSwitchFail = expectedDryRunGateFailures.some(
      record => record.gate === GATE_KILL_SWITCH
    )
    const htmlPostalAddressOk = NEWSLETTER_POSTAL_ADDRESS_LINES.every(line =>
      html.includes(line)
    )
    const textPostalAddressOk = text.includes(NEWSLETTER_POSTAL_ADDRESS)
    const planWarnings = result.planWarnings ?? []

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
      allIssueItemsFromCollector: {
        name: "Every issue item came from collector output",
        passed: allIssueItemsFromCollector,
        detail: allIssueItemsFromCollector
          ? `${linkedItemIds.length}/${linkedItemIds.length} issue item(s) emitted by collectNewsletterItems`
          : `issue items (${linkedItemIds.length}) did not all originate from verified collector candidates`
      },
      holdPathExercised: {
        name: "Medium/low confidence hold path exercised",
        passed:
          heldItems.length > 0 &&
          heldItems.every(
            held => !linkedItemIds.includes(held.id) && held.reason.length > 0
          ),
        detail:
          heldItems.length > 0
            ? formatHeldItemsLine(heldItems)
            : "no medium/low confidence candidate was held"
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
      postalAddressInFooter: {
        name: "Postal address in footer",
        passed: htmlPostalAddressOk && textPostalAddressOk,
        detail:
          htmlPostalAddressOk && textPostalAddressOk
            ? "Configured postal address present in HTML and text footers"
            : "Configured postal address missing from HTML or text footer"
      },
      expectedVsUnexpectedGateFailures: {
        name: "Expected vs unexpected gate failures",
        passed:
          unexpectedGateFailures.length === 0 &&
          footerGatePassed &&
          hasExpectedKillSwitchFail &&
          expectedDryRunGateFailures.length === 1,
        detail: `expected=[${expectedDryRunGateFailures.map(g => g.gate).join(", ")}], unexpected=[${unexpectedGateFailures.map(g => g.gate).join(", ")}], g6_footer=${footerGatePassed ? "pass" : "fail"}`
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
          itemsCollected: collected.length,
          itemsHeld: heldItems,
          itemsInIssue: linkedItemIds.length,
          itemCount: linkedItemIds.length,
          allIssueItemsFromCollector,
          listUnsubscribeHeaders: sampleListUnsubscribe,
          transportCalls: runTransportCalls,
          settingsCounter: { before: counterBefore, after: counterAfter },
          planWarnings,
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
      itemsCollected: collected.length,
      itemsHeld: heldItems,
      itemsInIssue: linkedItemIds.length,
      itemCount: linkedItemIds.length,
      allIssueItemsFromCollector,
      counterBefore,
      counterAfter,
      transportCalls: runTransportCalls,
      eligibleSubscribers: report?.recipientSummary.eligibleSubscribers ?? 0,
      totalSubscribers: subscribers.length,
      distinctVariants: report?.recipientSummary.distinctVariants ?? 0,
      expectedDryRunGateFailures,
      unexpectedGateFailures,
      planWarnings,
      checks,
      allPassed,
      outputDir: runDir
    })
  }

  const finalDryRunsRemaining = state.settings?.dryRunIssuesRemaining ?? -1
  const allIssueItemsFromCollector =
    runSummaries.length > 0 &&
    runSummaries.every(run => run.allIssueItemsFromCollector)
  const overallPassed =
    runSummaries.length === 3 &&
    runSummaries.every(run => run.allPassed) &&
    allIssueItemsFromCollector &&
    finalDryRunsRemaining === 0 &&
    totalTransportCalls === 0

  const summary: DryRunHarnessSummary = {
    generatedAt: new Date().toISOString(),
    outputDir: outDir,
    totalRuns: runSummaries.length,
    finalDryRunsRemaining,
    totalTransportCalls,
    allIssueItemsFromCollector,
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

async function main() {
  try {
    const { outDir } = parseDryRunCliArgs(process.argv.slice(2))
    const summary = await runDryRunHarness({ outDir })
    const summaryPath = path.join(outDir, "summary.md")
    console.log(
      `Newsletter dry-run harness ${summary.overallPassed ? "PASSED" : "FAILED"} (${summary.totalRuns} runs, counter=${summary.finalDryRunsRemaining}, transportCalls=${summary.totalTransportCalls})`
    )
    console.log(`Summary written to ${summaryPath}`)
    if (!summary.overallPassed) {
      process.exitCode = 1
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}

const isEntrypoint =
  typeof process.argv[1] === "string" &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url

if (isEntrypoint) {
  void main()
}
