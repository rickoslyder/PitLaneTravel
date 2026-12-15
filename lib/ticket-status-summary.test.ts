import { describe, expect, it } from "vitest"
import { ticketStatusSummary } from "@/lib/ticket-status-summary"

describe("ticketStatusSummary", () => {
  const summary = ticketStatusSummary(2027)

  it("accounts for every checked 2027 race exactly once", () => {
    expect(summary.total).toBeGreaterThan(0)
    expect(
      summary.onSale + summary.limited + summary.notOnSale + summary.soldOut
    ).toBe(summary.total)
  })

  it("reports ISO check dates", () => {
    expect(summary.oldestCheck).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(summary.newestCheck >= summary.oldestCheck).toBe(true)
  })

  it("has no races for a season the site does not track", () => {
    expect(ticketStatusSummary(1999).total).toBe(0)
  })
})
