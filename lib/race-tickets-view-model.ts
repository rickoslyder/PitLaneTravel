/**
 * The ticket facts of one race, shaped for the Tickets section, the hero
 * button and the gift block.
 *
 * Pure: it reads the ticket rows, the checked official status and the race,
 * and returns a plain object. Nothing here reads a database, and nothing is
 * invented: a fact the data does not hold comes back as null, and the gift
 * block says so in words.
 *
 * Rules, in short:
 * - The race is "buy now" when any seller has a race-day admission product on
 *   sale or limited. Otherwise the most useful remaining state wins.
 * - What a price covers comes from structured data, never from its wording.
 *   Unknown coverage never counts as race-day entry.
 * - "From" counts adult race-day admission products on sale or limited.
 *   Add-ons, concessions and tickets for other days never count. A price that
 *   buys several days is named as a pass wherever it is shown.
 * - A sold-out product is never featured and never holds the red button.
 * - Every buy button has a disclosure line built from data: the final
 *   domain, and whether the seller is official, a partner or a reseller.
 */

import {
  RACE_CHILD_TICKET_RULES,
  type RaceChildTicketRule
} from "@/data/race-child-ticket-rules"
import type {
  RaceTicketPriceLine,
  RaceTicketStatusEntry
} from "@/data/race-ticket-status"
import {
  coverageFromStoredDays,
  coversRaceDay,
  passName,
  passNote,
  unknownCoverage,
  type TicketCoverage
} from "@/lib/ticket-coverage"
import {
  affiliatePartnerFromUrl,
  ticketOutboundRel
} from "@/lib/ticket-affiliate"
import { sellerRedirectUrl, ticketGoHref } from "@/lib/ticket-go"
import {
  ticketCheckedListingApplies,
  ticketSellerHost
} from "@/components/races/tickets/ticket-presentation"
import { formatIsoCalendarDay } from "@/lib/race-datetime"

export type SellerKind = "official" | "authorised_reseller" | "partner"
export type OfferStatus =
  | "on_sale"
  | "limited"
  | "sold_out"
  | "not_on_sale"
  | "waitlist"
  | "unknown"
export type ProductKind = "admission" | "addon" | "hospitality" | "package"

/** What the race as a whole is, for the hero line and the Tickets header. */
export type RaceTicketsStatus =
  | "buy_now"
  | "waitlist"
  | "not_on_sale"
  | "sold_out"
  | "unknown"

export type RaceTicketsState =
  | RaceTicketsStatus
  | "finished"
  | "postponed"
  | "cancelled"

/** What the main button on a seller does. */
export type SellerAction = "buy" | "register" | "waitlist" | "details"

/** How the Tickets section lays out its offers. */
export type TicketsLayout = "none" | "single" | "few" | "several" | "many"

export interface TicketProduct {
  id: string
  name: string
  kind: ProductKind
  /** True only when the data shows the product admits on race day. */
  admitsRaceDay: boolean
  coverage: TicketCoverage
  /** The price as written, such as "US$55". */
  priceText: string | null
  /** The price in whole units, for comparing inside one currency. */
  amount: number | null
  /** The currency prefix as written, such as "US$" or "€". */
  currency: string | null
  priceIsFrom: boolean
  /** One line: what the seller says about fees, or "Fees not published." */
  fee: string
  status: OfferStatus
  /** The ticket row behind it, when it came from one. */
  ticketId: number | null
  featured: boolean
}

export interface TicketSeller {
  id: string
  displayName: string
  kind: SellerKind
  finalDomain: string | null
  /** True when we may earn from a purchase through this link. */
  monetised: boolean
  /** The named partner behind a monetised link. */
  partnerName: string | null
  /** The organiser hands the buyer on to another ticket office to pay. */
  handOff: string | null
  status: OfferStatus
  action: SellerAction
  checkedAt: string | null
  sourceUrl: string | null
  /** Where the button goes: our own `/go/<id>` hop, or the seller's page. */
  href: string | null
  rel: string
  products: TicketProduct[]
  /** "Opens {domain}. Official seller. ..." Always shown by the button. */
  disclosure: string
}

export interface TicketFromPrice {
  text: string
  amount: number
  currency: string | null
  productId: string
  /** "3-day pass" and the like when the price buys several days. */
  pass: string | null
}

export interface GiftCell {
  key:
    | "cost"
    | "pay"
    | "delivery"
    | "transfer"
    | "kids"
    | "two-races"
    | "access"
  label: string
  text: string
  /** True when the data holds no answer and the cell says so. */
  unknown: boolean
  /** A page that answers in more detail. */
  link?: { href: string; label: string }
}

export interface RaceTickets {
  state: RaceTicketsState
  /** The race-wide status behind `state`, for the hero ticket line. */
  status: RaceTicketsStatus
  checkedAt: string | null
  sellers: TicketSeller[]
  /** The on-sale seller that holds the button. */
  primary: TicketSeller | null
  /** Sellers that are not on sale while another one is. */
  closedSellers: { displayName: string; line: string }[]
  from: TicketFromPrice | null
  featuredProductId: string | null
  /** Available race-day admission products: what the layout counts. */
  offerCount: number
  layout: TicketsLayout
  /** When tickets go on sale, if a source says. */
  onSaleDate: string | null
  gift: GiftCell[]
  flags: {
    doubleHeader: { part: number; of: number } | null
    singleDay: boolean
    monthLong: boolean
    firstEdition: boolean
    timesNotPublished: boolean
  }
}

export interface TicketRowInput {
  id: number
  title: string
  description?: string | null
  ticketType?: string | null
  seatingDetails?: string | null
  availability: string
  daysIncluded?: unknown
  isChildTicket?: boolean | null
  resellerUrl: string
  currentPrice?: { price: string | number; currency?: string | null } | null
}

export interface BuildRaceTicketsInput {
  race: {
    slug?: string | null
    name: string
    date: string
    status?: string | null
    weekend_start?: string | null
    weekend_end?: string | null
    circuit?: { name?: string | null } | null
  }
  rows?: readonly TicketRowInput[]
  /** The checked official status for this race, if there is one. */
  checked?: RaceTicketStatusEntry | null
  /** The series' own store, when the race has no checked status. */
  storeOffer?: { href: string; label: string } | null
  now?: Date
  finished?: boolean
  /** Session times are listed for this race. */
  sessionsPublished?: boolean
  /** This is the first edition, when the data says so. */
  firstEdition?: boolean
  /** Extra products from a venue guide, as price lines. */
  extraLines?: readonly RaceTicketPriceLine[]
}

// A space may follow any prefix: the stored São Paulo lines read "R$ 132".
const CURRENCY_PREFIX =
  /^(?:US\$|C\$|A\$|NZ\$|HK\$|S\$|R\$|CZK|HUF|CHF|AED|SAR|QAR|JPY|[$€£¥])\s?/i

/**
 * "US$55", "€65", "R$ 132", "CZK 2,340 (€98)" or "HUF 81,400": the first
 * price and its prefix.
 */
export function parsePrice(
  text: string | null | undefined
): { amount: number; currency: string; text: string; from: boolean } | null {
  const raw = text?.trim()
  if (!raw) return null
  const from = /^from\s+/i.test(raw)
  const value = raw.replace(/^from\s+/i, "")
  const match = CURRENCY_PREFIX.exec(value)
  if (!match) return null
  const rest = value.slice(match[0].length)
  const digits = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?/.exec(rest)
  if (!digits) return null
  const amount = Number(
    digits[1].replace(/,/g, "") + (digits[2] ? `.${digits[2]}` : "")
  )
  if (!Number.isFinite(amount)) return null
  const currency = match[0].trim()
  return {
    amount,
    currency,
    text: `${match[0]}${digits[0]}`.replace(/\s+/g, " "),
    from
  }
}

const DAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday"
]

/** Things that are not an entry ticket for the race itself. */
const NOT_ADMISSION =
  /\b(wristband|snake pit|legends day|carb day|practice|parking|camping|campsite|camper|moto camp|paddock|pit ?walk|hospitality|add-?on|upgrade|programme|program|merchandise|shuttle|transfer|lounge|suite|vip)\b/i

/**
 * Child, junior, youth, senior, student and reduced or disability concession
 * lines, including age-banded tiers ("ages 8 to 16", "under 25", "over 65",
 * "65 and over"). They stay in the ticket list, but they never set the headline
 * adult price.
 */
const CONCESSION = new RegExp(
  "\\b(?:" +
    [
      "child|children|kids?|junior|juniors|youth|teen|teens",
      "seniors?|students?|pensioners?|oaps?|concessions?",
      "disabilit(?:y|ies)|disabled|wheelchair",
      "half[- ]price|meia[- ]entrada",
      "reduced(?![- ]+(?:view|visibility))",
      // "ages 8 to 16", "aged 65", "age 12"
      "age[sd]?\\s+\\d+",
      // "under 25", "under-12s", "over 65", "over-65s"
      "under[- ]?\\d{1,2}s?",
      "over[- ]?(?:1[2-9]|[2-9]\\d)s?",
      // "65 and over", "14 and under", "25 or younger"
      "\\d{1,2}s?\\s*(?:and|or|&)\\s*(?:under|over|older|younger)"
    ].join("|") +
    ")\\b",
  "i"
)

/** True for a child, youth, age-band or reduced/disability concession line. */
export function isConcessionTicket(name: string): boolean {
  return CONCESSION.test(name)
}

/** Child, reduced and other concession fares never set a headline price. */
function adultFares(products: readonly TicketProduct[]): TicketProduct[] {
  return products.filter(product => !isConcessionTicket(product.name))
}

/**
 * The race's calendar dates: the checked list for a race that runs over more
 * than one day, otherwise the race's own date.
 */
function raceDatesOf(
  raceDate: string,
  checked: RaceTicketStatusEntry | null
): string[] {
  if (checked?.raceDates?.length) return [...checked.raceDates]
  const time = new Date(raceDate).getTime()
  if (Number.isNaN(time)) return []
  return [new Date(time).toISOString().slice(0, 10)]
}

/** Whether a product is an entry ticket that admits on race day. */
export function admitsRaceDay(input: {
  name: string
  coverage: TicketCoverage
  raceDates: readonly string[]
}): boolean {
  if (NOT_ADMISSION.test(input.name)) return false
  return coversRaceDay(input.coverage, input.raceDates)
}

function daysFromRow(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((day): day is string => typeof day === "string")
      .map(day => day.toLowerCase())
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, included]) => included === true)
      .map(([day]) => day.toLowerCase())
  }
  return []
}

/** The pass wording for a stored row's price, when its title does not say it. */
export function storedTicketPassNote(
  row: { title: string; daysIncluded?: unknown },
  raceDate?: string | Date | null
): string | null {
  if (!raceDate) return null
  const coverage = coverageFromStoredDays({
    title: row.title,
    days: daysFromRow(row.daysIncluded),
    raceDates: raceDatesOf(String(new Date(raceDate).toISOString()), null)
  })
  return passNote(row.title, coverage)
}

export function offerStatusFromRow(availability: string): OfferStatus {
  switch (availability.trim().toLowerCase()) {
    case "available":
    case "on_sale":
      return "on_sale"
    case "limited":
      return "limited"
    case "sold_out":
      return "sold_out"
    case "not_on_sale":
      return "not_on_sale"
    case "waitlist":
      return "waitlist"
    default:
      return "unknown"
  }
}

function offerStatusFromChecked(status: RaceTicketStatusEntry["status"]): {
  status: OfferStatus
  action: SellerAction
} {
  switch (status) {
    case "on_sale":
      return { status: "on_sale", action: "buy" }
    case "waitlist":
      return { status: "waitlist", action: "waitlist" }
    case "register_interest":
      return { status: "not_on_sale", action: "register" }
    case "coming_soon":
    case "renewals_or_presale_only":
      return { status: "not_on_sale", action: "details" }
    case "sold_out":
      return { status: "sold_out", action: "details" }
  }
}

const isLive = (status: OfferStatus) =>
  status === "on_sale" || status === "limited"

/** The sentence about fees: what the seller says, or that it says nothing. */
export function feeLine(note: string | null | undefined): string {
  const sentence = /Prices? include[^.]*\./i.exec(note ?? "")
  return sentence ? sentence[0].trim() : "Fees not published."
}

const FORMULA_E_HOST = "fiaformulae.com"

const SERIES_STORE_NAMES: Record<string, string> = {
  "ticketing.formula1.com": "Official F1 ticket store",
  "tickets.formula1.com": "Official F1 ticket store",
  "tickets.motogp.com": "Official MotoGP ticket store"
}

function handOffFor(host: string | null): string | null {
  if (!host) return null
  if (host === FORMULA_E_HOST || host.endsWith(`.${FORMULA_E_HOST}`)) {
    return "Formula E hands you on to a local official ticket office to pay."
  }
  return null
}

/**
 * How a sentence names a seller: "the official Australian Grand Prix ticket
 * page" reads on its own where "Official Australian Grand Prix ticket page"
 * would not.
 */
export function sellerRef(displayName: string): string {
  const name = displayName.trim()
  if (/^official\b/i.test(name)) {
    return `the ${name.charAt(0).toLowerCase()}${name.slice(1)}`
  }
  return name
}

/** The line that sits beside every buy button. Never parsed from a link label. */
export function sellerDisclosure(seller: {
  finalDomain: string | null
  kind: SellerKind
  monetised: boolean
  handOff?: string | null
}): string {
  const opens = seller.finalDomain
    ? `Opens ${seller.finalDomain}.`
    : "Opens the seller's site."
  const parts = [opens]
  if (seller.monetised) {
    parts.push(
      "Partner link: we may earn a commission. Your price is the same."
    )
  } else if (seller.kind === "authorised_reseller") {
    parts.push("Authorised reseller. Prices may differ from face value.")
  } else if (seller.kind === "partner") {
    parts.push("Partner link. Your price is the same.")
  } else {
    parts.push(
      "Official seller. PitLane Travel doesn't sell tickets or earn from this link."
    )
  }
  if (seller.handOff) parts.push(seller.handOff)
  return parts.join(" ")
}

function slugKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function productFromRow(
  row: TicketRowInput,
  raceDates: readonly string[],
  sellerStatusHint: OfferStatus
): TicketProduct {
  const name = row.title.trim()
  const coverage = coverageFromStoredDays({
    title: name,
    days: daysFromRow(row.daysIncluded),
    raceDates
  })
  const price = row.currentPrice ? Number(row.currentPrice.price) : Number.NaN
  const currency = row.currentPrice?.currency?.trim() || null
  const status = offerStatusFromRow(row.availability)
  const type = row.ticketType ?? ""
  const kind: ProductKind =
    NOT_ADMISSION.test(name) || type === "vip"
      ? type === "vip"
        ? "hospitality"
        : "addon"
      : "admission"
  void sellerStatusHint
  return {
    id: `row-${row.id}`,
    name,
    kind,
    admitsRaceDay:
      kind === "admission" && admitsRaceDay({ name, coverage, raceDates }),
    coverage,
    priceText: Number.isFinite(price)
      ? `${currency ? `${currency} ` : ""}${groupedAmount(price)}`
      : null,
    amount: Number.isFinite(price) && price > 0 ? price : null,
    currency,
    priceIsFrom: false,
    fee: "Fees not published.",
    status,
    ticketId: row.id,
    featured: false
  }
}

function productsFromLines(
  lines: readonly RaceTicketPriceLine[],
  raceDates: readonly string[],
  status: OfferStatus,
  fee: string
): TicketProduct[] {
  return lines.map((line, index) => {
    const price = parsePrice(line.price)
    const nonAdmission = NOT_ADMISSION.test(line.label)
    return {
      id: `line-${index}-${slugKey(line.label)}`,
      name: line.label,
      kind: nonAdmission ? "addon" : "admission",
      admitsRaceDay:
        !nonAdmission &&
        price !== null &&
        price.amount > 0 &&
        admitsRaceDay({
          name: line.label,
          coverage: line.covers ?? unknownCoverage,
          raceDates
        }),
      coverage: line.covers ?? unknownCoverage,
      priceText: price?.text ?? (line.price.trim() || null),
      amount: price && price.amount > 0 ? price.amount : null,
      currency: price?.currency ?? null,
      priceIsFrom: price?.from ?? false,
      fee,
      status,
      ticketId: null,
      featured: false
    }
  })
}

function bestStatus(statuses: readonly OfferStatus[]): OfferStatus {
  const order: OfferStatus[] = [
    "on_sale",
    "limited",
    "waitlist",
    "not_on_sale",
    "sold_out",
    "unknown"
  ]
  for (const status of order) if (statuses.includes(status)) return status
  return "unknown"
}

function actionFor(status: OfferStatus): SellerAction {
  if (isLive(status)) return "buy"
  if (status === "waitlist") return "waitlist"
  if (status === "not_on_sale") return "register"
  return "details"
}

function checkedLabel(checkedAt: string | null): string {
  return checkedAt ? ` (checked ${formatIsoCalendarDay(checkedAt)})` : ""
}

function seller(input: {
  id: string
  displayName: string
  href: string | null
  viaGo: boolean
  status: OfferStatus
  action: SellerAction
  checkedAt: string | null
  sourceUrl: string | null
  products: TicketProduct[]
  urlForDomain: string | null
}): TicketSeller {
  const partnerName = input.urlForDomain
    ? affiliatePartnerFromUrl(input.urlForDomain)
    : null
  const monetised = partnerName !== null
  const finalDomain = ticketSellerHost(input.urlForDomain)
  const kind: SellerKind = monetised ? "partner" : "official"
  const handOff = handOffFor(finalDomain)
  return {
    id: input.id,
    displayName: input.displayName,
    kind,
    finalDomain,
    monetised,
    partnerName,
    handOff,
    status: input.status,
    action: input.action,
    checkedAt: input.checkedAt,
    sourceUrl: input.sourceUrl,
    href: input.href,
    rel: ticketOutboundRel(partnerName),
    products: input.products,
    disclosure: sellerDisclosure({ finalDomain, kind, monetised, handOff })
  }
}

function layoutFor(count: number): TicketsLayout {
  if (count <= 0) return "none"
  if (count === 1) return "single"
  if (count <= 3) return "few"
  if (count <= 6) return "several"
  return "many"
}

function dayDiff(start?: string | null, end?: string | null): number | null {
  if (!start || !end) return null
  const a = new Date(start).getTime()
  const b = new Date(end).getTime()
  if (Number.isNaN(a) || Number.isNaN(b)) return null
  return Math.round((b - a) / 86_400_000)
}

/** "Race 2" in the slug or name gives the double-header part. */
export function doubleHeaderOf(race: {
  slug?: string | null
  name: string
}): { part: number; of: number } | null {
  const match = /\brace[- ]?([12])\b/i.exec(`${race.slug ?? ""} ${race.name}`)
  return match ? { part: Number(match[1]), of: 2 } : null
}

/** "General admission, Race Day" becomes "General admission". */
function shortTierName(name: string): string {
  const first = name.split(/,| - /)[0]?.trim() || name.trim()
  // A cut inside brackets ("Laterale Parabolica A and B (21A") drops the bracket.
  const clean =
    first.includes("(") && !first.includes(")")
      ? first.slice(0, first.indexOf("(")).trim() || first
      : first
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

/** 1043.71 becomes "1,043.71"; whole amounts have no decimals: "2,087". */
export function groupedAmount(amount: number): string {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2
  })
}

function twoFor(amount: number, currency: string | null): string {
  const total = amount * 2
  // Thousands are grouped whether or not there are cents: US$2,087.42.
  const formatted = Number.isInteger(total)
    ? total.toLocaleString("en-US")
    : total.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
  // Letter codes read as "HUF 162,800" or "JPY 19,200"; symbols stay attached.
  const gap = currency && /[A-Za-z]$/.test(currency) ? " " : ""
  return `${currency ?? ""}${gap}${formatted}`
}

function giftBlock(input: {
  sellers: TicketSeller[]
  primary: TicketSeller | null
  tiers: TicketProduct[]
  doubleHeader: boolean
  feeNote: string | null
  checkedNote: string | null
  childRule: RaceChildTicketRule | null
}): GiftCell[] {
  const lead = input.primary ?? input.sellers[0] ?? null
  const name = lead ? sellerRef(lead.displayName) : "the seller"
  const cells: GiftCell[] = []

  // Cost for two: two of the cheapest-per-tier race-day admission products.
  const priced = input.tiers
    .filter(tier => tier.amount !== null)
    .sort((a, b) => (a.amount as number) - (b.amount as number))
  if (priced.length > 0) {
    const fees =
      input.feeNote === "No booking fees on the F1 store."
        ? input.feeNote
        : /include/i.test(input.feeNote ?? "")
          ? "Fees included."
          : "Before fees."
    const seen = new Set<string>()
    const tiers = priced.filter(tier => {
      const key = shortTierName(tier.name)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    const lines = tiers.slice(0, 3).map(tier => {
      const from = tier.priceIsFrom ? "from " : ""
      const name = shortTierName(tier.name)
      // The short name can drop the words that said it was a pass.
      const pass = passNote(name, tier.coverage)
      const what = pass ? `${name}, ${pass}` : name
      return `${what}: ${from}${twoFor(tier.amount as number, tier.currency)} for two.`
    })
    cells.push({
      key: "cost",
      label: "Cost for two",
      text: `${lines.join(" ")} ${fees}`,
      unknown: false
    })
  } else {
    cells.push({
      key: "cost",
      label: "Cost for two",
      text: `Not published yet. We'll show it here once ${name} lists prices.`,
      unknown: true
    })
  }

  let pay = `You pay ${name} directly.`
  if (lead?.monetised) {
    pay = `You pay ${name}. We may earn a commission; your price is the same.`
  } else if (lead?.kind === "authorised_reseller") {
    pay = `You pay ${name}, an authorised reseller.`
  } else if (lead?.handOff) {
    pay = `You pay ${name}'s ticket office. ${lead.handOff}`
  }
  cells.push({ key: "pay", label: "Who you pay", text: pay, unknown: false })

  cells.push({
    key: "delivery",
    label: "Delivery",
    text: `Not published yet. Check ${name}'s ticket terms.`,
    unknown: true
  })
  cells.push({
    key: "transfer",
    label: "Name changes and transfers",
    text: `Not published. Ask ${name} before buying for someone else.`,
    unknown: true
  })
  const rule = input.childRule
  cells.push({
    key: "kids",
    label: "Kids",
    text:
      input.checkedNote ??
      rule?.text ??
      `Not published yet. Ask ${name} about children's tickets.`,
    unknown: input.checkedNote === null && rule === null,
    ...(rule ? { link: { href: rule.guideHref, label: rule.guideLabel } } : {})
  })
  if (input.doubleHeader) {
    cells.push({
      key: "two-races",
      label: "Two races",
      text: `Not published yet. Ask ${name} whether one ticket covers both races.`,
      unknown: true
    })
  } else {
    cells.push({
      key: "access",
      label: "Accessible seating",
      text: `Not published yet. Ask ${name} about accessible seating.`,
      unknown: true
    })
  }
  return cells
}

export function buildRaceTickets(input: BuildRaceTicketsInput): RaceTickets {
  const { race } = input
  const now = input.now ?? new Date()
  void now
  const rows = input.rows ?? []
  const checked = input.checked ?? null
  const checkedAt = checked?.checkedOn ?? null
  const sellers: TicketSeller[] = []
  const feeNote = checked?.prices?.feeOverride ?? feeLine(checked?.prices?.note)
  const raceDates = raceDatesOf(race.date, checked)

  // 1. The checked official seller, with its price lines as products.
  const checkedHost = checked ? ticketSellerHost(checked.sellerUrl) : null
  const checkedUrl = checked ? sellerRedirectUrl(checked.sellerUrl) : null
  if (checked && checkedUrl) {
    const mapped = offerStatusFromChecked(checked.status)
    const products = checked.prices
      ? productsFromLines(
          checked.prices.lines,
          raceDates,
          mapped.status,
          feeNote
        )
      : []
    sellers.push(
      seller({
        id: `checked-${checkedHost ?? "seller"}`,
        displayName: checked.sellerName,
        href: checkedUrl,
        viaGo: false,
        status: mapped.status,
        action: mapped.action,
        checkedAt: checked.checkedOn,
        sourceUrl: checked.onSaleSourceUrl ?? null,
        products,
        urlForDomain: checkedUrl
      })
    )
  } else if (input.storeOffer && sellerRedirectUrl(input.storeOffer.href)) {
    const href = sellerRedirectUrl(input.storeOffer.href) as string
    sellers.push(
      seller({
        id: `store-${ticketSellerHost(href) ?? "store"}`,
        displayName:
          SERIES_STORE_NAMES[ticketSellerHost(href) ?? ""] ??
          input.storeOffer.label,
        href,
        viaGo: false,
        status: "unknown",
        action: "details",
        checkedAt: null,
        sourceUrl: null,
        products: [],
        urlForDomain: href
      })
    )
  }

  // 2. Stored ticket rows, one seller per final domain. A row that a newer
  //    checked status replaces (same seller, or a closed one) folds in.
  //    A sold-out check closes the race: a stored row it replaces (the
  //    Tickets section drops the same rows) must not reopen it in the hero.
  const byHost = new Map<string, TicketRowInput[]>()
  for (const row of rows) {
    if (
      checked?.status === "sold_out" &&
      ticketCheckedListingApplies({
        availability: row.availability,
        resellerUrl: row.resellerUrl,
        checkedSellerUrl: checked.sellerUrl,
        checkedStatus: checked.status,
        replacesStoredListing: checked.replacesStoredListing,
        raceDate: race.date
      })
    ) {
      continue
    }
    const host = ticketSellerHost(row.resellerUrl) ?? "unknown"
    byHost.set(host, [...(byHost.get(host) ?? []), row])
  }
  for (const [host, group] of byHost) {
    const products = group.map(row => productFromRow(row, raceDates, "unknown"))
    const status = bestStatus(products.map(product => product.status))
    const sameAsChecked = checkedHost !== null && host === checkedHost
    if (sameAsChecked && sellers[0]) {
      // The checked line is newer than the row for the same seller.
      if (sellers[0].products.length === 0) sellers[0].products = products
      continue
    }
    const open = products.find(product => isLive(product.status))
    const first = open ?? products[0]
    const url = sellerRedirectUrl(group[0].resellerUrl)
    if (!url) continue
    const name =
      SERIES_STORE_NAMES[host] ?? affiliatePartnerFromUrl(url) ?? host
    sellers.push(
      seller({
        id: `rows-${host}`,
        displayName: name,
        href: first.ticketId !== null ? ticketGoHref(first.ticketId) : url,
        viaGo: first.ticketId !== null,
        status,
        action: actionFor(status),
        checkedAt: null,
        sourceUrl: null,
        products,
        urlForDomain: url
      })
    )
  }

  // A venue guide's own price lines join the first seller's products.
  if (input.extraLines && input.extraLines.length > 0 && sellers[0]) {
    sellers[0].products = [
      ...sellers[0].products,
      ...productsFromLines(
        input.extraLines,
        raceDates,
        sellers[0].status,
        feeNote
      )
    ]
  }

  // 3. Race-wide status and the seller that holds the button.
  const liveSellers = sellers.filter(item => isLive(item.status))
  const primary = liveSellers[0] ?? null
  const overall = bestStatus(sellers.map(item => item.status))
  const status: RaceTicketsStatus = primary
    ? "buy_now"
    : overall === "waitlist"
      ? "waitlist"
      : overall === "not_on_sale"
        ? "not_on_sale"
        : overall === "sold_out"
          ? "sold_out"
          : "unknown"

  // 4. Available race-day admission products, "from" and featured.
  const available = sellers
    .filter(item => isLive(item.status))
    .flatMap(item => item.products)
    .filter(
      product =>
        product.kind === "admission" &&
        product.admitsRaceDay &&
        isLive(product.status)
    )
  // Best available and "from" are the cheapest adult fare. A concession is
  // never either, even when it is all a seller lists.
  const adultAvailable = adultFares(available)
  const adultPriced = adultAvailable.filter(product => product.amount !== null)
  const adultCurrency = adultPriced[0]?.currency ?? null
  const adultCheapest = adultPriced
    .filter(product => product.currency === adultCurrency)
    .sort((a, b) => (a.amount as number) - (b.amount as number))[0]
  const from: TicketFromPrice | null = adultCheapest
    ? {
        text:
          adultCheapest.priceText ??
          `${adultCheapest.currency ?? ""}${adultCheapest.amount}`,
        amount: adultCheapest.amount as number,
        currency: adultCheapest.currency,
        productId: adultCheapest.id,
        pass: passName(adultCheapest.coverage)
      }
    : null
  const featured = adultCheapest ?? adultAvailable[0] ?? null
  for (const item of sellers) {
    for (const product of item.products) {
      product.featured = featured !== null && product.id === featured.id
    }
  }

  const closedSellers =
    primary === null
      ? []
      : sellers
          .filter(item => item !== primary && !isLive(item.status))
          .map(item => ({
            displayName: item.displayName,
            line: `${item.displayName}: closed${checkedLabel(item.checkedAt ?? checkedAt)}`
          }))

  // 5. Race state.
  const raceStatus = (race.status ?? "").toLowerCase()
  const state: RaceTicketsState =
    raceStatus === "cancelled"
      ? "cancelled"
      : raceStatus === "postponed"
        ? "postponed"
        : input.finished
          ? "finished"
          : status

  const double = doubleHeaderOf(race)
  const span = dayDiff(race.weekend_start, race.weekend_end)
  const gift = giftBlock({
    sellers,
    primary: primary ?? sellers[0] ?? null,
    tiers: adultAvailable,
    doubleHeader: double !== null,
    feeNote: checked?.prices ? feeNote : null,
    checkedNote: childNote(checked?.prices?.note),
    childRule: RACE_CHILD_TICKET_RULES[race.slug ?? ""] ?? null
  })

  return {
    state,
    status,
    checkedAt,
    sellers,
    primary,
    closedSellers,
    from,
    featuredProductId: featured?.id ?? null,
    offerCount: available.length,
    layout: layoutFor(available.length),
    onSaleDate: checked?.onSaleDate ?? null,
    gift,
    flags: {
      doubleHeader: double,
      singleDay: span === 0 || (!race.weekend_start && !race.weekend_end),
      monthLong: span !== null && span >= 14,
      firstEdition: Boolean(input.firstEdition),
      timesNotPublished: input.sessionsPublished === false
    }
  }
}

/** The seller's own sentence about children, when its note has one. */
function childNote(note: string | null | undefined): string | null {
  const sentence = /[^.]*\b(children|kids)\b[^.]*\./i.exec(note ?? "")
  return sentence ? sentence[0].trim() : null
}

/** The hero button for a race: its words and whether it is the red one. */
export function heroTicketCta(
  state: RaceTicketsState
): { label: string; tone: "buy" | "ink" } | null {
  switch (state) {
    case "buy_now":
      return { label: "Find tickets", tone: "buy" }
    case "waitlist":
    case "not_on_sale":
      return { label: "How to get tickets", tone: "ink" }
    case "sold_out":
      return { label: "See ticket options", tone: "ink" }
    default:
      return null
  }
}

/** The ticket line over the hero: its words at both sizes. */
export interface HeroTicketLine {
  /** Desktop wording, before the days count. */
  long: string
  /** 375 wording, before the days count. */
  short: string
}

/**
 * "Tickets on sale · race-day entry from US$55" and its short form, for the
 * states that have something to say. Null for finished, cancelled, postponed
 * and unknown: the hero says those in its own words. The days count is added
 * in the browser.
 */
export function heroTicketLine(tickets: RaceTickets): HeroTicketLine | null {
  const seller =
    tickets.primary?.displayName ??
    tickets.sellers[0]?.displayName ??
    "the official seller"
  const fromText = tickets.from?.text.replace(/^from\s+/i, "") ?? null
  switch (tickets.state) {
    case "buy_now": {
      // A price for several days is named as a pass, never as race-day entry.
      const pass = tickets.from?.pass ?? null
      return {
        long: fromText
          ? `Tickets on sale · ${pass ?? "race-day entry"} from ${fromText}`
          : "Tickets on sale",
        short: fromText
          ? `On sale · ${pass ?? "entry"} from ${fromText}`
          : "On sale"
      }
    }
    case "waitlist":
      return {
        long: `Waitlist open at ${seller}`,
        short: "Waitlist open"
      }
    case "not_on_sale": {
      const when = tickets.onSaleDate
        ? `Tickets go on sale ${formatIsoCalendarDay(tickets.onSaleDate)}`
        : "Not on general sale yet"
      return { long: when, short: when }
    }
    case "sold_out":
      return {
        long: "Tickets sold out",
        short: "Sold out"
      }
    default:
      return null
  }
}

/**
 * The tickets of a race from what the page already loaded: the ticket rows
 * and the checked official status. One call, so the hero, the nav and the
 * Tickets section agree on the state.
 */
export function raceTicketsForRace(input: {
  race: BuildRaceTicketsInput["race"] & { season?: number | null }
  rows: readonly TicketRowInput[]
  checked: RaceTicketStatusEntry | null
  storeOffer: { href: string; label: string } | null
  finished: boolean
  sessionsPublished?: boolean
}): RaceTickets {
  return buildRaceTickets({
    race: input.race,
    rows: input.rows,
    checked: input.finished ? null : input.checked,
    storeOffer: input.finished ? null : input.storeOffer,
    finished: input.finished,
    sessionsPublished: input.sessionsPublished
  })
}
