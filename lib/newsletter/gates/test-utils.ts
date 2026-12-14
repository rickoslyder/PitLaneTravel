/*
<ai_context>
Test helpers for the send-gate unit tests. These build fetch mocks and fixture
items so every gate can be exercised without a network or a database.
</ai_context>
*/

import type { FetchLike, NewsletterItemInput } from "./types"

export function textResponse(text: string, status = 200): Response {
  return new Response(text, { status })
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  })
}

/** Build a fetch stub that routes on the requested method and URL. */
export function fetchMock(
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>
): FetchLike {
  return async (input, init) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url
    return handler(url, init)
  }
}

export function validItem(
  overrides: Partial<NewsletterItemInput> = {}
): NewsletterItemInput {
  return {
    id: "item-1",
    changeType: "on-sale",
    raceKey: "belgian-grand-prix-2027-f1-2027",
    headline: "Belgian Grand Prix 2027 tickets on sale",
    body: "General sale opened.",
    factKey: "ticket_status",
    factValue: { ticket_status: "on_sale" },
    pagePath: "/races/belgian-grand-prix-2027-f1-2027",
    officialSourceUrl: "https://example.com/spa-tickets",
    secondarySourceUrl: null,
    sourceCheckedAt: new Date("2027-01-15T10:00:00.000Z"),
    confidence: "high",
    status: "candidate",
    ...overrides
  }
}
