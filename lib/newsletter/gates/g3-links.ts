/*
<ai_context>
Gate 3 — all links return 200. Each link is checked with HEAD, falling back to
GET when the server rejects HEAD, with redirects followed; the final status is
the result. A link that errors (network failure or timeout) counts as failed.
Pure: the fetch function is injected, and an optional AbortSignal.timeout is
applied when a timeout is requested.
</ai_context>
*/

import {
  errorMessage,
  gateFail,
  gatePass,
  type FetchLike,
  type GateResult,
  type NewsletterItemInput
} from "./types"
import { DEFAULT_BASE_URL } from "./g2-live-page"

export const GATE_LINKS = "g3_links"

export interface LinkCheckResult {
  url: string
  method: "head" | "get"
  finalStatus: number
  ok: boolean
  error?: string
}

export interface CheckLinkOptions {
  timeoutMs?: number
}

export async function checkLink(
  url: string,
  fetchFn: FetchLike,
  options: CheckLinkOptions = {}
): Promise<LinkCheckResult> {
  const signal = options.timeoutMs
    ? AbortSignal.timeout(options.timeoutMs)
    : undefined

  const request = (method: "HEAD" | "GET") =>
    fetchFn(url, { method, redirect: "follow", signal })

  let res: Response
  try {
    res = await request("HEAD")
  } catch (err) {
    try {
      res = await request("GET")
    } catch (getErr) {
      return {
        url,
        method: "get",
        finalStatus: 0,
        ok: false,
        error: errorMessage(getErr)
      }
    }
    if (!res.ok) {
      return {
        url,
        method: "get",
        finalStatus: res.status,
        ok: false
      }
    }
    return { url, method: "get", finalStatus: res.status, ok: true }
  }

  if (res.ok) {
    return { url, method: "head", finalStatus: res.status, ok: true }
  }

  // HEAD was rejected or reported a non-2xx status; fall back to GET.
  try {
    res = await request("GET")
  } catch (err) {
    return {
      url,
      method: "get",
      finalStatus: 0,
      ok: false,
      error: errorMessage(err)
    }
  }
  return { url, method: "get", finalStatus: res.status, ok: res.status === 200 }
}

export async function checkLinks(
  urls: readonly string[],
  fetchFn: FetchLike,
  options: CheckLinkOptions = {}
): Promise<GateResult> {
  const results: LinkCheckResult[] = []
  const unique = [...new Set(urls.filter(url => url && url.length > 0))]
  if (unique.length === 0) {
    return gatePass(GATE_LINKS, { linksChecked: 0 })
  }

  for (const url of unique) {
    results.push(await checkLink(url, fetchFn, options))
  }

  const failed = results.filter(result => !result.ok)
  if (failed.length > 0) {
    return gateFail(
      GATE_LINKS,
      { failed, linksChecked: results.length },
      `${failed.length} link(s) did not return 200`
    )
  }
  return gatePass(GATE_LINKS, {
    linksChecked: results.length,
    links: results.map(result => ({
      url: result.url,
      finalStatus: result.finalStatus,
      method: result.method
    }))
  })
}

/**
 * Derive the links a rendered issue must check from its items: the official and
 * secondary source URLs and the on-site page path. Preference and unsubscribe
 * links with a test token are supplied separately by the caller (not built in
 * phase 1).
 */
export function collectIssueLinks(
  items: readonly NewsletterItemInput[],
  baseUrl: string = DEFAULT_BASE_URL
): string[] {
  const links: string[] = []
  const site = baseUrl.replace(/\/$/, "")
  for (const item of items) {
    if (item.officialSourceUrl) links.push(item.officialSourceUrl)
    if (item.secondarySourceUrl) links.push(item.secondarySourceUrl)
    if (item.pagePath) links.push(`${site}${item.pagePath}`)
  }
  return [...new Set(links)]
}
