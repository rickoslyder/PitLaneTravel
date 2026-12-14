import { describe, expect, it } from "vitest"
import {
  checkLink,
  checkLinks,
  collectIssueLinks,
  GATE_LINKS
} from "./g3-links"
import { fetchMock, textResponse, validItem } from "./test-utils"

function methodRouter(routes: Record<string, { head?: number; get?: number }>) {
  return fetchMock((url, init) => {
    const method = (init?.method ?? "GET").toLowerCase()
    const route = routes[url] ?? {}
    const status = (method === "head" ? route.head : route.get) ?? 200
    return textResponse(method === "head" ? "" : "ok", status)
  })
}

describe("g3 links", () => {
  it("passes a link that answers 200 to HEAD", async () => {
    const result = await checkLink(
      "https://example.com/a",
      methodRouter({ "https://example.com/a": { head: 200 } })
    )
    expect(result.ok).toBe(true)
    expect(result.method).toBe("head")
  })

  it("falls back to GET when HEAD is rejected and passes on GET 200", async () => {
    const result = await checkLink(
      "https://example.com/a",
      methodRouter({ "https://example.com/a": { head: 405, get: 200 } })
    )
    expect(result.ok).toBe(true)
    expect(result.method).toBe("get")
    expect(result.finalStatus).toBe(200)
  })

  it("fails a link that returns 404 on both HEAD and GET", async () => {
    const result = await checkLink(
      "https://example.com/missing",
      methodRouter({ "https://example.com/missing": { head: 404, get: 404 } })
    )
    expect(result.ok).toBe(false)
    expect(result.finalStatus).toBe(404)
  })

  it("fails closed when the fetch rejects", async () => {
    const result = await checkLink(
      "https://example.com/a",
      fetchMock(() => {
        throw new Error("timeout")
      })
    )
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/timeout/)
  })

  it("follows redirects", async () => {
    const seen: string[] = []
    await checkLink(
      "https://example.com/a",
      fetchMock((url, init) => {
        seen.push(`${init?.method ?? "GET"} ${init?.redirect ?? "none"}`)
        return textResponse("ok", 200)
      })
    )
    expect(seen.every(entry => entry.includes("follow"))).toBe(true)
  })

  it("checkLinks fails when any link fails and lists the failures", async () => {
    const result = await checkLinks(
      ["https://example.com/ok", "https://example.com/bad"],
      methodRouter({
        "https://example.com/ok": { head: 200 },
        "https://example.com/bad": { head: 404, get: 404 }
      })
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/did not return 200/)
  })

  it("collects item source and page links without duplicates", () => {
    const items = [
      validItem({
        officialSourceUrl: "https://example.com/spa",
        pagePath: null
      }),
      validItem({
        officialSourceUrl: "https://example.com/spa",
        secondarySourceUrl: "https://example.com/second",
        pagePath: "/races/spa"
      })
    ]
    const links = collectIssueLinks(items)
    expect(links).toEqual([
      "https://example.com/spa",
      "https://example.com/second",
      "https://www.pitlanetravel.com/races/spa"
    ])
  })

  it("exposes the gate name", () => {
    expect(GATE_LINKS).toBe("g3_links")
  })
})
