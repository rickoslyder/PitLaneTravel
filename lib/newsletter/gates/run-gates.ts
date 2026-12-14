/*
<ai_context>
Run all send gates for an issue (and its items), writing every result to
nl_gate_results via the injected writer. Returns { passed, failures } where any
failure carries a hold_reason the caller applies to the item or issue. The
runner never throws on a failing gate: a gate that errors counts as failed
(fail closed). Pure and re-runnable — a function of the current state, so it can
be called again immediately before the canary and again before the main send.
</ai_context>
*/

import { checkSourceFresh, GATE_SOURCE_FRESH } from "./g1-source-fresh"
import { checkLivePage, GATE_LIVE_PAGE } from "./g2-live-page"
import { checkLinks, collectIssueLinks, GATE_LINKS } from "./g3-links"
import {
  checkLeakScan,
  GATE_LEAK_SCAN,
  type LeakScanFields
} from "./g4-leak-scan"
import {
  checkDatabaseMatch,
  GATE_DATABASE_MATCH,
  type GrandstandsLookup,
  type RaceRow,
  type TicketStateLookup
} from "./g5-database-match"
import { checkFooter, GATE_FOOTER, type FooterContent } from "./g6-footer"
import { checkConfidence, GATE_CONFIDENCE } from "./g7-confidence"
import { checkKillSwitch, GATE_KILL_SWITCH } from "./g8-kill-switch"
import {
  errorMessage,
  gateFail,
  type FetchLike,
  type GateFailure,
  type GateResult,
  type GateResultRecord,
  type NewsletterIssueInput,
  type NewsletterItemInput,
  type NewsletterSettingsInput
} from "./types"

export interface RenderedEmail {
  subject?: string | null
  preheader?: string | null
  html?: string | null
  text?: string | null
  altText?: string | string[] | null
  links?: string[]
  footer?: FooterContent
}

export interface RunGatesDeps {
  fetch: FetchLike
  now?: () => Date
  baseUrl?: string
  getRaceBySlug?: (slug: string) => Promise<RaceRow | null>
  getTicketStateBySlug?: TicketStateLookup
  getGrandstandsByCircuitSlug?: GrandstandsLookup
  /** Override gate 1's claim check (default: every claimed value present). */
  claimPresent?: (sourceText: string, item: NewsletterItemInput) => boolean
  /** Override gate 2's fact extractor (default: JSON-LD mapping). */
  extractFact?: (html: string, item: NewsletterItemInput) => unknown
  /** Override gate 1's source-age limit in hours (default: 24). */
  sourceMaxAgeHours?: number
  rendered?: RenderedEmail
  settings: NewsletterSettingsInput
  env?: Record<string, string | undefined> | null
  paused?: boolean
  sentToday?: number
  sentThisMonth?: number
  planDailyCap?: number
  monthlySendCap?: number
  writeResult: (record: GateResultRecord) => Promise<void> | void
}

export interface RunGatesResult {
  passed: boolean
  failures: GateFailure[]
  results: GateResultRecord[]
}

const ITEM_GATES: Array<{
  gate: string
  run: (item: NewsletterItemInput, deps: RunGatesDeps) => Promise<GateResult>
}> = [
  {
    gate: GATE_SOURCE_FRESH,
    run: (item, deps) =>
      checkSourceFresh(item, {
        fetch: deps.fetch,
        now: deps.now,
        claimPresent: deps.claimPresent,
        maxAgeHours: deps.sourceMaxAgeHours
      })
  },
  {
    gate: GATE_LIVE_PAGE,
    run: (item, deps) =>
      checkLivePage(item, {
        fetch: deps.fetch,
        baseUrl: deps.baseUrl,
        now: deps.now,
        extractFact: deps.extractFact
      })
  },
  {
    gate: GATE_DATABASE_MATCH,
    run: (item, deps) => {
      const getRaceBySlug =
        deps.getRaceBySlug ??
        (async () => {
          throw new Error("no race reader configured")
        })
      return checkDatabaseMatch(item, {
        getRaceBySlug,
        getTicketStateBySlug: deps.getTicketStateBySlug,
        getGrandstandsByCircuitSlug: deps.getGrandstandsByCircuitSlug,
        now: deps.now
      })
    }
  },
  {
    gate: GATE_CONFIDENCE,
    run: (item, _deps) => Promise.resolve(checkConfidence(item))
  }
]

async function runOne(
  gate: string,
  fn: () => Promise<GateResult>
): Promise<GateResult> {
  try {
    return await fn()
  } catch (err) {
    return gateFail(
      gate,
      { error: errorMessage(err) },
      `${gate} errored: ${errorMessage(err)}`
    )
  }
}

export async function runGates(
  issue: NewsletterIssueInput,
  items: NewsletterItemInput[],
  deps: RunGatesDeps
): Promise<RunGatesResult> {
  const issueId = issue.id ?? null
  const results: GateResultRecord[] = []
  const failures: GateFailure[] = []

  const record = (itemId: string | null, result: GateResult) => {
    const row: GateResultRecord = {
      issueId,
      itemId,
      gate: result.gate,
      passed: result.passed,
      detail: result.detail
    }
    results.push(row)
    if (!result.passed) {
      failures.push({
        gate: result.gate,
        holdReason: result.holdReason ?? `${result.gate} failed`,
        detail: result.detail,
        itemId
      })
    }
    return deps.writeResult(row)
  }

  for (const item of items) {
    for (const itemGate of ITEM_GATES) {
      const result = await runOne(itemGate.gate, () => itemGate.run(item, deps))
      await record(item.id ?? null, result)
    }
  }

  const rendered = deps.rendered ?? {}
  const links = rendered.links ?? collectIssueLinks(items, deps.baseUrl)

  const leakFields: LeakScanFields = {
    subject: rendered.subject,
    preheader: rendered.preheader,
    html: rendered.html,
    text: rendered.text,
    altText: rendered.altText,
    linkUrls: rendered.links
  }

  const issueGateResults: Array<Promise<GateResult>> = [
    runOne(GATE_LINKS, () => checkLinks(links, deps.fetch)),
    runOne(GATE_LEAK_SCAN, () => Promise.resolve(checkLeakScan(leakFields))),
    runOne(GATE_FOOTER, () =>
      Promise.resolve(checkFooter(rendered.footer ?? {}))
    ),
    runOne(GATE_KILL_SWITCH, () =>
      Promise.resolve(
        checkKillSwitch({
          settings: deps.settings,
          env: deps.env,
          paused: deps.paused,
          sentToday: deps.sentToday,
          sentThisMonth: deps.sentThisMonth,
          planDailyCap: deps.planDailyCap,
          monthlySendCap: deps.monthlySendCap
        })
      )
    )
  ]

  for (const resultPromise of issueGateResults) {
    const result = await resultPromise
    await record(null, result)
  }

  return {
    passed: failures.length === 0,
    failures,
    results
  }
}
