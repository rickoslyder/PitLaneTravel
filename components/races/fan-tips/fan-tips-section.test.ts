import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  fanTipsForRace,
  fanTipsForRaceSlug,
  fanTipsStatusText,
  visibleFanTipSlots,
  type FanTipsBox
} from "@/content/fan-tips"
import { abuDhabiGrandPrix2026FanTips } from "@/content/fan-tips/abu-dhabi-grand-prix-2026"
import { lasVegasGrandPrix2026FanTips } from "@/content/fan-tips/las-vegas-grand-prix-2026"
import { qatarGrandPrix2026FanTips } from "@/content/fan-tips/qatar-grand-prix-2026"
import { FanTipsBoxView, FanTipsSection } from "./fan-tips-section"

const QATAR_SLUG = "qatar-grand-prix-2026-f1-2026"
const ABU_DHABI_SLUG = "abu-dhabi-grand-prix-2026-f1-2026"
const LAS_VEGAS_SLUG = "las-vegas-grand-prix-2026-f1-2026"
const F1_2026_CALENDAR_HREF = "https://www.formula1.com/en/racing/2026"
const QATAR_STATUS =
  "The 2026 Qatar Grand Prix is on the official F1 calendar as of November 11, 2026, as Round 22, with the race on Sunday, November 29. Check formula1.com before booking non-refundable travel."
const ABU_DHABI_STATUS =
  "The 2026 Abu Dhabi Grand Prix was held on Sunday, December 6, 2026. The 2027 race is scheduled for December 10–12, 2027; check formula1.com before booking non-refundable travel."
const ABU_DHABI_CALENDAR_HREF =
  "https://www.formula1.com/en/racing/2027/united-arab-emirates"
const LAS_VEGAS_STATUS =
  "On the official F1 calendar as of November 11, 2026. Race: Saturday, November 21, 8 PM local. The promoter's ticket terms say all sales are final. [L2]"
const FLEXIBLE_BOOKING_LEAD =
  "If you can, book refundable or flexible fares, and a hotel you can cancel for free."
const PUBLISH_DATE_PLACEHOLDER = "[" + "publish date" + "]"
const FORBIDDEN_COPY = [
  "F1 has said it is monitoring",
  "Imola",
  "Scout",
  "HOLD",
  "TODO",
  "Grawk",
  "Writer",
  "Engineering Lead",
  PUBLISH_DATE_PLACEHOLDER
]

function markup(tips: FanTipsBox) {
  return renderToStaticMarkup(createElement(FanTipsBoxView, { tips }))
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
}

function visibleText(tips: FanTipsBox) {
  return markup(tips).replace(/<[^>]+>/g, "")
}

describe("fan tips slots", () => {
  it("leaves out a slot that has no bullets, including its source and note", () => {
    const tips: FanTipsBox = {
      raceSlug: "example-grand-prix",
      heading: "What fans wish they'd known: Example Grand Prix",
      calendarVerifiedOn: "2026-10-31",
      statusLine: "Status line stays.",
      leads: [],
      slots: [
        {
          id: "getting-out",
          title: "Getting out",
          bullets: ["Leave before the podium. (2025)"]
        },
        {
          id: "queues",
          title: "Queues to expect",
          source: {
            label: "should not render",
            href: "https://example.com/should-not-render"
          },
          bullets: [],
          note: "This empty-slot note must not render."
        },
        {
          id: "what-you-can-bring",
          title: "What you can bring",
          bullets: ["   "]
        }
      ],
      footer: "Based on 1 fan report. Last checked October 31, 2026.",
      sources: [{ label: "Example thread", href: "https://redd.it/example" }]
    }

    expect(visibleFanTipSlots(tips.slots).map(slot => slot.title)).toEqual([
      "Getting out"
    ])

    const html = markup(tips)
    expect(fanTipsStatusText(tips)).toBe(
      "On the official F1 calendar as of October 31, 2026. Status line stays."
    )
    expect(html).toContain(
      "On the official F1 calendar as of October 31, 2026."
    )
    expect(html).toContain("Getting out")
    expect(html).toContain("Leave before the podium. (2025)")
    expect(html).not.toContain("Queues to expect")
    expect(html).not.toContain("What you can bring")
    expect(html).not.toContain("should not render")
    expect(html).not.toContain("This empty-slot note must not render.")
  })
})

describe("fan tips on race pages", () => {
  it("returns nothing for a race with no fan-tips data", () => {
    expect(fanTipsForRaceSlug(null)).toBeNull()
    expect(fanTipsForRaceSlug("plt-e2e-synthetic-grand-prix")).toBeNull()
    const html = renderToStaticMarkup(
      createElement(FanTipsSection, {
        slug: "plt-e2e-synthetic-grand-prix"
      })
    )
    expect(html).toBe("")
  })

  it("renders the Qatar and Abu Dhabi copy with plain external source links", () => {
    const qatar = fanTipsForRaceSlug(QATAR_SLUG)
    const abuDhabi = fanTipsForRaceSlug(ABU_DHABI_SLUG)
    expect(qatar).toBe(qatarGrandPrix2026FanTips)
    expect(abuDhabi).toBe(abuDhabiGrandPrix2026FanTips)

    const boxes = [
      [qatar!, F1_2026_CALENDAR_HREF, "November 11, 2026"],
      [abuDhabi!, ABU_DHABI_CALENDAR_HREF, "December 6, 2026"]
    ] as const
    for (const [tips, calendarHref, statusDate] of boxes) {
      expect(tips.calendarVerifiedOn).toBe("2026-11-11")
      expect(visibleFanTipSlots(tips.slots)).toHaveLength(7)
      const html = markup(tips)
      const text = visibleText(tips)
      expect(html).toContain(`>${tips.heading}<`)
      expect(text).toContain(fanTipsStatusText(tips))
      expect(text).toContain(statusDate)
      expect(text).not.toContain("Oct 31, 2026")
      expect(text).not.toContain("Nov 11, 2026")
      expect(html).toContain(`href="${calendarHref}"`)
      expect(html).toContain(">formula1.com<")
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')
      expect(text).toContain(FLEXIBLE_BOOKING_LEAD)
      expect(html).toContain(tips.footer)
      expect(html).not.toContain("sponsored")
      expect(html).not.toContain("/api/redirect")
      expect(text).not.toContain("F1 has said it is monitoring")
      for (const source of tips.sources) {
        expect(html).toContain(`href="${source.href}"`)
        expect(html).toContain(`>${source.label}<`)
      }
    }

    const qatarText = visibleText(qatar!)
    expect(qatarText).toContain(QATAR_STATUS)
    expect(qatarText).toContain(
      "Official source: Lusail 2026 ticket terms. The 2024 itemised list fills the gaps, because Lusail hasn't published a 2026 banned-items list."
    )
    expect(markup(qatar!)).toContain(
      'href="https://www.lcsc.qa/terms-conditions/formula-1-qatar-airways-grand-prix-qatar-2026-lic-ticket-terms-conditions"'
    )
    expect(qatarText).toContain(
      "Based on 16 fan reports from r/GrandPrixTravel, Nov 2024–Nov 2025. Fan reports last checked October 31, 2026. Calendar status re-checked November 11, 2026."
    )
    expect(qatarText).toContain(
      `${FLEXIBLE_BOOKING_LEAD} In 2025 one fan's five-star Doha hotel booking was cancelled a week before the race, and the same fan passed on reports of another hotel doing the same. (2025; fan report, r/GrandPrixTravel, Nov 2025) [15][16]`
    )
    expect(qatarText).not.toContain("Book refundable rooms if you can.")

    const abuDhabiText = visibleText(abuDhabi!)
    expect(abuDhabiText).toContain(ABU_DHABI_STATUS)
    expect(abuDhabi!.reportsNote).toBe(
      "These reports are from the 2024 and 2025 races."
    )
    expect(abuDhabiText).toContain(
      "These reports are from the 2024 and 2025 races."
    )
    expect(abuDhabiText).toContain("Official source: abudhabigp.com 2026 FAQ.")
    expect(markup(abuDhabi!)).toContain(
      '<h3 class="text-base font-semibold">What you can bring</h3>'
    )
    expect(markup(abuDhabi!)).toContain(
      'href="https://www.abudhabigp.com/en/faq"'
    )
    expect(abuDhabiText).toContain(
      "Based on reports from 13 fans on r/GrandPrixTravel, Dec 2024–Feb 2026. Fan reports last checked October 31, 2026. Calendar status re-checked November 11, 2026."
    )
    expect(abuDhabiText).toContain(FLEXIBLE_BOOKING_LEAD)
  })

  it("renders the Las Vegas box with the authored November 11, 2026 status", () => {
    const lasVegas = fanTipsForRaceSlug(LAS_VEGAS_SLUG)
    expect(lasVegas).toBe(lasVegasGrandPrix2026FanTips)
    expect(lasVegas?.calendarVerifiedOn).toBe("2026-11-11")
    expect(visibleFanTipSlots(lasVegas!.slots)).toHaveLength(7)

    const html = markup(lasVegas!)
    const text = visibleText(lasVegas!)
    expect(html).toContain(`>${lasVegas!.heading}<`)
    expect(text).toContain(LAS_VEGAS_STATUS)
    expect(text).toContain(fanTipsStatusText(lasVegas!))
    expect(text).toContain("[L1]")
    expect(text).toContain("[L2]")
    expect(text).not.toContain("Nov 11, 2026")
    expect(text).not.toContain("F1 has said it is monitoring")
    expect(html).toContain("https://f1lasvegasgp.com/plan/f1-az-guide/")
    expect(html).not.toContain("/api/redirect")
    for (const source of lasVegas!.sources) {
      expect(html).toContain(`href="${source.href}"`)
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')
      expect(html).toContain(`>${source.label}<`)
    }
  })

  it("does not render a bracketed placeholder", () => {
    const boxes = [
      [fanTipsForRaceSlug(QATAR_SLUG), "November 11, 2026"],
      [fanTipsForRaceSlug(ABU_DHABI_SLUG), "December 6, 2026"],
      [fanTipsForRaceSlug(LAS_VEGAS_SLUG), "November 11, 2026"]
    ] as const
    for (const [tips, statusDate] of boxes) {
      const text = visibleText(tips!)
      for (const marker of FORBIDDEN_COPY) {
        expect(text).not.toContain(marker)
      }
      expect(text).not.toContain(PUBLISH_DATE_PLACEHOLDER)
      expect(text).not.toMatch(/\[[^\]]*\s[^\]]*\]/)
      expect(text).not.toMatch(/\[[^\]]*[A-Za-z]{2,}[^\]]*\]/)
      expect(text).toContain(statusDate)
    }
  })
})

const NEUTRAL_STATUS =
  "Dates and session times for this race can change. Check formula1.com before booking non-refundable travel."
const NEUTRAL_CALENDAR_HREF = "https://www.formula1.com/en/racing/2026"

describe("fan tips keyed by circuit", () => {
  const CASES = [
    {
      circuitName: "Yas Marina Circuit",
      season: 2027,
      slug: "abu-dhabi-grand-prix-2027-f1-2027",
      authored: abuDhabiGrandPrix2026FanTips
    },
    {
      circuitName: "Lusail International Circuit",
      season: 2027,
      slug: "qatar-grand-prix-2027-f1-2027",
      authored: qatarGrandPrix2026FanTips
    },
    {
      circuitName: "Las Vegas Strip Circuit",
      season: 2027,
      slug: "las-vegas-grand-prix-2027-f1-2027",
      authored: lasVegasGrandPrix2026FanTips
    }
  ]

  it("serves a 2027 race the same content with a neutral status", () => {
    for (const testCase of CASES) {
      const tips = fanTipsForRace({
        slug: testCase.slug,
        season: testCase.season,
        circuitName: testCase.circuitName
      })
      expect(tips).not.toBeNull()
      expect(tips!.heading).toBe(testCase.authored.heading)
      expect(tips!.leads).toEqual(testCase.authored.leads)
      expect(tips!.slots).toEqual(testCase.authored.slots)
      expect(fanTipsStatusText(tips!)).toBe(NEUTRAL_STATUS)
      expect(visibleText(tips!)).not.toContain("as of November 11, 2026")

      const html = markup(tips!)
      expect(html).toContain(`href="${NEUTRAL_CALENDAR_HREF}"`)
      expect(html).toContain(">formula1.com<")
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')
    }
  })

  it("keeps the authored 2026 status when the race slug matches", () => {
    expect(
      fanTipsForRace({
        slug: ABU_DHABI_SLUG,
        season: 2026,
        circuitName: "Yas Marina Circuit"
      })
    ).toBe(abuDhabiGrandPrix2026FanTips)
    expect(
      fanTipsForRace({
        slug: QATAR_SLUG,
        season: 2026,
        circuitName: "Lusail International Circuit"
      })
    ).toBe(qatarGrandPrix2026FanTips)
  })

  it("returns nothing for another circuit", () => {
    expect(
      fanTipsForRace({
        slug: "british-grand-prix-2027-f1-2027",
        season: 2027,
        circuitName: "Silverstone Circuit"
      })
    ).toBeNull()
    const html = renderToStaticMarkup(
      createElement(FanTipsSection, {
        slug: "british-grand-prix-2027-f1-2027",
        season: 2027,
        circuitName: "Silverstone Circuit"
      })
    )
    expect(html).toBe("")
  })
})

describe("fan tips series guard", () => {
  it("keeps F1 circuit tips off MotoGP races at the same circuit", () => {
    expect(
      fanTipsForRace({
        slug: "qatar-motogp-2027",
        season: 2027,
        circuitName: "Lusail International Circuit",
        seriesSlug: "motogp"
      })
    ).toBeNull()
    expect(
      fanTipsForRace({
        slug: "qatar-grand-prix-2027-f1-2027",
        season: 2027,
        circuitName: "Lusail International Circuit",
        seriesSlug: "f1"
      })
    ).not.toBeNull()
  })
})

describe("fan report label", () => {
  it("wraps every fan-tips box in the labelled fan reports block", () => {
    const html = renderToStaticMarkup(
      createElement(FanTipsBoxView, { tips: qatarGrandPrix2026FanTips })
    )
    expect(html).toContain("data-fan-report-block")
    expect(html).toContain("Fan reports</span>")
    expect(html).toContain("Not official guidance</span>")
  })
})

describe("fan tips slot headings", () => {
  it("keeps every source out of the slot heading and links it officially", () => {
    for (const tips of [
      fanTipsForRaceSlug(QATAR_SLUG)!,
      fanTipsForRaceSlug(ABU_DHABI_SLUG)!,
      fanTipsForRaceSlug(LAS_VEGAS_SLUG)!
    ]) {
      const html = markup(tips)
      const headings = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map(
        match => match[1]
      )
      expect(headings.length).toBeGreaterThan(0)
      for (const heading of headings) {
        expect(heading).not.toMatch(/[<(]/)
      }
      for (const slot of tips.slots) {
        if (!slot.source) continue
        expect(slot.title).not.toMatch(/\(/)
        expect(slot.source.href).toMatch(/^https:\/\//)
        expect(html).toContain(`href="${slot.source.href}"`)
        expect(html).toContain(`>${slot.source.label}</a>`)
      }
    }
  })
})
