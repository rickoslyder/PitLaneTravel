/*
<ai_context>
Gate 2 — live page shows the same fact. Fetches
https://www.pitlanetravel.com<page_path> from production (cache-busted) and
extracts the structured fact (by default from JSON-LD), then compares it with
fact_value. Fails when the page doesn't show the fact or can't be fetched.
Pure: fetch, base URL, the clock and the extractor are injected.
</ai_context>
*/

import { factContainedIn, expectedFactValue } from "./fact-compare"
import {
  errorMessage,
  gateFail,
  gatePass,
  type FetchLike,
  type GateResult,
  type NewsletterItemInput
} from "./types"

export const GATE_LIVE_PAGE = "g2_live_page"
export const DEFAULT_BASE_URL = "https://www.pitlanetravel.com"

export interface LivePageDeps {
  fetch: FetchLike
  baseUrl?: string
  now?: () => Date
  /** Extract the structured fact from rendered page HTML. Default: JSON-LD. */
  extractFact?: (html: string, item: NewsletterItemInput) => unknown
}

function extractJsonLdBlocks(html: string): unknown[] {
  const blocks: unknown[] = []
  const re =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(html))) {
    const text = match[1].trim()
    if (!text) continue
    try {
      blocks.push(JSON.parse(text))
    } catch {
      // Skip malformed JSON-LD blocks rather than failing the whole page.
    }
  }
  return blocks
}

function findValueForKey(
  node: unknown,
  key: string
): { found: boolean; value: unknown } {
  if (Array.isArray(node)) {
    for (const entry of node) {
      const result = findValueForKey(entry, key)
      if (result.found) return result
    }
    return { found: false, value: null }
  }
  if (node && typeof node === "object") {
    const record = node as Record<string, unknown>
    if (Object.prototype.hasOwnProperty.call(record, key)) {
      return { found: true, value: record[key] }
    }
    for (const value of Object.values(record)) {
      const result = findValueForKey(value, key)
      if (result.found) return result
    }
  }
  return { found: false, value: null }
}

function defaultExtractFact(html: string, item: NewsletterItemInput): unknown {
  const blocks = extractJsonLdBlocks(html)
  if (blocks.length === 0) return null
  if (!item.factKey) return blocks[0]
  for (const block of blocks) {
    const result = findValueForKey(block, item.factKey)
    if (result.found) return result.value
  }
  return null
}

export async function checkLivePage(
  item: NewsletterItemInput,
  deps: LivePageDeps
): Promise<GateResult> {
  if (!item.pagePath) {
    return gateFail(
      GATE_LIVE_PAGE,
      { reason: "missing page_path" },
      "the item has no page_path to check"
    )
  }

  const baseUrl = (deps.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "")
  const now = deps.now ?? (() => new Date())
  const url = `${baseUrl}${item.pagePath}`
  const extractFact = deps.extractFact ?? defaultExtractFact

  let res: Response
  try {
    res = await deps.fetch(url, {
      cache: "no-store",
      headers: { "cache-control": "no-cache", pragma: "no-cache" }
    })
  } catch (err) {
    return gateFail(
      GATE_LIVE_PAGE,
      { url, reason: `page fetch failed: ${errorMessage(err)}` },
      `page fetch failed: ${errorMessage(err)}`
    )
  }
  if (!res.ok) {
    return gateFail(
      GATE_LIVE_PAGE,
      { url, status: res.status },
      `live page returned HTTP ${res.status}`
    )
  }

  const html = await res.text()
  const extracted = extractFact(html, item)
  const expected = expectedFactValue(item.factKey, item.factValue)
  if (extracted === null || extracted === undefined) {
    return gateFail(
      GATE_LIVE_PAGE,
      { url, reason: "structured fact not found on the page" },
      "the live page does not show the structured fact"
    )
  }
  if (!factContainedIn(expected, extracted)) {
    return gateFail(
      GATE_LIVE_PAGE,
      { url, expected, actual: extracted },
      "the live page shows a different fact"
    )
  }

  return gatePass(GATE_LIVE_PAGE, {
    url,
    checkedAt: now().toISOString()
  })
}
