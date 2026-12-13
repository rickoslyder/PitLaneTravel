import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AbuDhabi2026PostRace } from "./abu-dhabi-2026-post-race"
import { RESULT_STATUS_LABEL } from "@/data/races/abu-dhabi-grand-prix-2026-result"

function markup() {
  return renderToStaticMarkup(createElement(AbuDhabi2026PostRace))
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
}

function text(html: string) {
  return html.replace(/<[^>]+>/g, " ")
}

describe("Abu Dhabi 2026 completed-state block", () => {
  it("renders the status line and the result-status label in each specified place", () => {
    const html = markup()
    expect(html).toContain("data-abu-dhabi-2026-post-race")
    expect(text(html)).toContain(
      "Race finished · Sunday, December 6, 2026 · Round 23 of 23"
    )
    const occurrences = html.split(RESULT_STATUS_LABEL).length - 1
    expect(occurrences).toBe(4)
    expect(text(html)).toContain(
      "Before the race, Red Bull Racing and McLaren were tied on 456 points"
    )
    expect(text(html)).toContain(
      "Red Bull Racing finished third on 485 points, one point ahead of McLaren on 484. Final result, subject to appeal."
    )
  })

  it("renders the fourth and fifth places and the standings rows", () => {
    const body = text(markup())
    expect(body).toContain("George Russell")
    expect(body).toContain("+9.533s")
    expect(body).toContain("Lando Norris")
    expect(body).toContain("+13.790s")
    expect(body).toContain("after a five-second penalty")
    expect(body).toContain("284")
    expect(body).toContain("McLaren")
    expect(body).toContain("485")
    expect(body).toContain("Red Bull Racing")
    expect(body).toContain("484")
    expect(body).toContain("Haas F1 Team")
    expect(body).toContain("Cadillac")
  })

  it("renders the 2027 next-race block with the waitlist CTA", () => {
    const html = markup()
    const body = text(html)
    expect(body).toContain("Next race here: Abu Dhabi Grand Prix 2027")
    expect(body).toContain("2027 · Waitlist open")
    expect(body).toContain("Join the waitlist on the official F1 ticket store")
    expect(html).toContain(
      'href="https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"'
    )
    expect(html).toContain('href="https://www.abudhabigp.com/en"')
  })

  it("renders the kept getting-there facts and plan-your-trip links", () => {
    const html = markup()
    const body = text(html)
    expect(body).toContain(
      "about 10 minutes by taxi from Zayed International Airport (AUH)"
    )
    expect(html).toContain('href="/guides/abu-dhabi-grand-prix-travel-guide"')
    expect(html).toContain(
      'href="/guides/abu-dhabi-grand-prix-travel-guide/first-timers"'
    )
    expect(html).toContain(
      'href="/guides/abu-dhabi-grand-prix-travel-guide/with-kids"'
    )
    expect(html).toContain(
      'href="/guides/abu-dhabi-grand-prix-travel-guide/what-to-bring"'
    )
  })
})
