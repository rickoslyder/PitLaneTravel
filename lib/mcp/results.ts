import { todayIso } from "@/lib/companion/dates"
import {
  COMPANION_ERROR_TAGS,
  type CompanionErrorPublic
} from "@/lib/companion/errors"
import { formatCompanionDay } from "@/lib/companion/format"

/**
 * Shapes every MCP tool answers with. A success carries a readable summary,
 * structured data and a provenance block (sources, check dates, stale flags,
 * live-feed freshness). A failure carries a tag, a message a person can read
 * and the next action to try. Nothing here reaches a database or the network.
 */

export const MCP_ERROR_TAGS = [
  ...COMPANION_ERROR_TAGS,
  "McpInvalidInputError",
  "McpNotFoundError",
  "McpAmbiguousQueryError",
  "McpUnavailableError",
  "McpRateLimitedError"
] as const

export type McpErrorTag = (typeof MCP_ERROR_TAGS)[number]

export type McpCandidate = {
  /** What to pass back to the tool to pick this one. */
  value: string
  label: string
}

export type McpToolError = {
  tag: McpErrorTag
  message: string
  next_action: string
  /** Present for an ambiguous query: the options to choose between. */
  candidates?: McpCandidate[]
}

export type McpSource = {
  url: string
  publisher: string
  licence?: string
}

export type RecordFreshness = {
  label: string
  /** Day a person or script last checked the record against its sources. */
  verified_at: string
  /** Day the record must be checked again, or null where none is stored. */
  review_by: string | null
  /** True once today is past `review_by`. */
  stale: boolean
}

export type LiveFeedFreshness = {
  feed: "weather" | "exchange_rate"
  /** What the reading is: a forecast, historical normals or a stored rate. */
  kind: string
  provider: string | null
  source_url: string | null
  fetched_at: string | null
  as_of: string | null
  stale: boolean
  /** True only for a real forecast. Climatology is never a forecast. */
  is_forecast: boolean | null
}

export type McpProvenance = {
  sources: McpSource[]
  /** The oldest check date among the records used, or null with no record. */
  checked_on: string | null
  /** The earliest review date among the records used. */
  review_by: string | null
  /** True when any record used is past its review date. */
  stale: boolean
  records: RecordFreshness[]
  live_feeds: LiveFeedFreshness[]
  /** Short caveats a reader must see, such as "not a forecast". */
  notices: string[]
}

export type ToolSuccess = {
  ok: true
  /** Readable answer. The footer with sources and dates is added for you. */
  summary: string
  data: Record<string, unknown>
  provenance: McpProvenance
}

export type ToolFailure = { ok: false; error: McpToolError }

export type ToolOutcome = ToolSuccess | ToolFailure

type RecordLike = {
  sources?: readonly McpSource[]
  verified_at: string
  review_by?: string | null
}

/** Collects the provenance of every record a tool answer rests on. */
export class ProvenanceBuilder {
  private readonly sources = new Map<string, McpSource>()
  private readonly records: RecordFreshness[] = []
  private readonly liveFeeds: LiveFeedFreshness[] = []
  private readonly notices: string[] = []
  private readonly today: string

  constructor(now: Date) {
    this.today = todayIso(now)
  }

  addSource(source: McpSource): this {
    if (!this.sources.has(source.url)) {
      this.sources.set(source.url, {
        url: source.url,
        publisher: source.publisher,
        ...(source.licence ? { licence: source.licence } : {})
      })
    }
    return this
  }

  addRecord(label: string, record: RecordLike): this {
    for (const source of record.sources ?? []) this.addSource(source)
    const reviewBy = record.review_by ?? null
    if (
      !this.records.some(
        existing =>
          existing.label === label &&
          existing.verified_at === record.verified_at &&
          existing.review_by === reviewBy
      )
    ) {
      this.records.push({
        label,
        verified_at: record.verified_at,
        review_by: reviewBy,
        stale: reviewBy !== null && this.today > reviewBy
      })
    }
    return this
  }

  addLiveFeed(feed: LiveFeedFreshness): this {
    this.liveFeeds.push(feed)
    if (feed.source_url && feed.provider) {
      this.addSource({ url: feed.source_url, publisher: feed.provider })
    }
    return this
  }

  addNotice(notice: string): this {
    if (!this.notices.includes(notice)) this.notices.push(notice)
    return this
  }

  build(): McpProvenance {
    const verified = this.records.map(r => r.verified_at).sort()
    const reviews = this.records
      .flatMap(r => (r.review_by ? [r.review_by] : []))
      .sort()
    const stale =
      this.records.some(r => r.stale) || this.liveFeeds.some(f => f.stale)
    return {
      sources: [...this.sources.values()],
      checked_on: verified[0] ?? null,
      review_by: reviews[0] ?? null,
      stale,
      records: this.records,
      live_feeds: this.liveFeeds,
      notices: this.notices
    }
  }
}

export function success(
  summary: string,
  data: Record<string, unknown>,
  provenance: McpProvenance
): ToolSuccess {
  return { ok: true, summary, data, provenance }
}

export function failure(
  tag: McpErrorTag,
  message: string,
  nextAction: string,
  candidates?: McpCandidate[]
): ToolFailure {
  return {
    ok: false,
    error: {
      tag,
      message,
      next_action: nextAction,
      ...(candidates && candidates.length > 0 ? { candidates } : {})
    }
  }
}

/** A tagged companion error, reduced to the fields a visitor may see. */
export function failureFromCompanion(error: CompanionErrorPublic): ToolFailure {
  return failure(error._tag, error.humanMessage, error.nextAction)
}

export function isMcpErrorTag(value: string): value is McpErrorTag {
  return (MCP_ERROR_TAGS as readonly string[]).includes(value)
}

const MAX_SOURCES_IN_TEXT = 6

function hostOf(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

/** The plain-text footer: freshness, then the first few sources. */
export function provenanceFooter(provenance: McpProvenance): string {
  const lines: string[] = []
  for (const notice of provenance.notices) lines.push(`Note: ${notice}`)
  if (provenance.checked_on) {
    const review = provenance.review_by
      ? ` Next review due ${formatCompanionDay(provenance.review_by)}.`
      : ""
    lines.push(
      `Checked: records last verified ${formatCompanionDay(provenance.checked_on)}.${review}`
    )
  }
  if (provenance.stale) {
    const stale = [
      ...provenance.records.filter(r => r.stale).map(r => r.label),
      ...provenance.live_feeds
        .filter(f => f.stale)
        .map(f => (f.feed === "weather" ? "weather feed" : "exchange rate"))
    ]
    lines.push(
      `Stale: ${stale.join(", ")} past the review or refresh date. Confirm with the official source before you travel.`
    )
  }
  // One entry per publisher and host; every page stays in the structured list.
  const names = [
    ...new Set(provenance.sources.map(s => `${s.publisher} (${hostOf(s.url)})`))
  ]
  const shown = names.slice(0, MAX_SOURCES_IN_TEXT)
  if (shown.length > 0) {
    const more = names.length - shown.length
    lines.push(
      `Sources: ${shown.join("; ")}${
        more > 0 ? `; and ${more} more in structuredContent.provenance` : ""
      }.`
    )
  }
  return lines.join("\n")
}

export type CallToolResult = {
  content: Array<{ type: "text"; text: string }>
  structuredContent: Record<string, unknown>
  isError?: boolean
}

/** The MCP `tools/call` result for an outcome. */
export function toCallToolResult(outcome: ToolOutcome): CallToolResult {
  if (outcome.ok) {
    const footer = provenanceFooter(outcome.provenance)
    return {
      content: [
        {
          type: "text",
          text: footer ? `${outcome.summary}\n\n${footer}` : outcome.summary
        }
      ],
      structuredContent: {
        ok: true,
        ...outcome.data,
        provenance: outcome.provenance
      }
    }
  }
  const { error } = outcome
  const options = error.candidates?.length
    ? `\nOptions:\n${error.candidates.map(c => `- ${c.value}: ${c.label}`).join("\n")}`
    : ""
  return {
    content: [
      {
        type: "text",
        text: `${error.message}\nNext: ${error.next_action}${options}`
      }
    ],
    structuredContent: { ok: false, error },
    isError: true
  }
}
