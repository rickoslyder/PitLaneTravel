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
import {
  FanReportLine,
  FanTipsBoxView,
  FanTipsSection
} from "./fan-tips-section"

const QATAR_SLUG = "qatar-grand-prix-2026-f1-2026"
const ABU_DHABI_SLUG = "abu-dhabi-grand-prix-2026-f1-2026"
const LAS_VEGAS_SLUG = "las-vegas-grand-prix-2026-f1-2026"
const F1_2026_CALENDAR_HREF = "https://www.formula1.com/en/racing/2026"
const QATAR_STATUS =
  "The 2026 Qatar Grand Prix was Round 22 of the official F1 calendar, with the race on Sunday, November 29, 2026. The 2027 Qatar Grand Prix is on the official F1 calendar as Round 23, December 3–5, 2027, with the race on Sunday, December 5. It's a sprint weekend. Session times are still to be confirmed. Checked November 29, 2026. Check formula1.com before booking non-refundable travel."
const ABU_DHABI_STATUS =
  "On the official F1 calendar as Round 23, with the race on Sunday, December 6, 2026. Checked November 11, 2026. Check formula1.com before booking non-refundable travel."
const LAS_VEGAS_STATUS =
  "The 2026 Las Vegas Grand Prix was Round 21 of the official F1 calendar, with the race on Saturday, November 21, 2026, at 20:00 local time. The 2027 Las Vegas Grand Prix is on the official F1 calendar as Round 22, November 18–20, 2027, with the race on Saturday, November 20. Session times are still to be confirmed. Checked November 29, 2026. Check formula1.com before booking non-refundable travel."
const FLEXIBLE_BOOKING_LEAD =
  "If you can, book refundable or flexible fares, and a hotel you can cancel for free."
const KNOW_BEFORE_YOU_GO_INTRO =
  "Official rules and advice for this race. Fans' own experiences are further down, in What fans say."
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
const BRACKET_ID = /\[[A-Z]{1,4}[0-9]+\]/

function markup(tips: FanTipsBox) {
  return renderToStaticMarkup(createElement(FanTipsBoxView, { tips }))
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
}

function visibleText(tips: FanTipsBox) {
  return markup(tips).replace(/<[^>]+>/g, "")
}

function fanItems(tips: FanTipsBox) {
  return [...tips.leads, ...tips.slots.flatMap(slot => slot.bullets)].filter(
    bullet => typeof bullet !== "string"
  )
}

describe("fan tips slots", () => {
  it("leaves out a slot that has no bullets, including its source and note", () => {
    const tips: FanTipsBox = {
      raceSlug: "example-grand-prix",
      heading: "What fans say: Example Grand Prix",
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
    expect(html).not.toContain("Example thread")
    expect(html).not.toContain("Sources:")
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

    for (const tips of [qatar!, abuDhabi!]) {
      expect(tips.calendarVerifiedOn).toBe("2026-11-11")
      expect(visibleFanTipSlots(tips.slots)).toHaveLength(7)
      const html = markup(tips)
      const text = visibleText(tips)
      expect(html).toContain(`>${tips.heading}<`)
      expect(text).toContain(fanTipsStatusText(tips))
      expect(text).not.toContain("Oct 31, 2026")
      expect(text).not.toContain("Nov 11, 2026")
      expect(text).not.toContain("11 November 2026")
      expect(html).toContain(`href="${F1_2026_CALENDAR_HREF}"`)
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
      }
      expect(html).not.toContain("Sources:")
      expect(html.match(/>What you can bring<\/h3>/g)).toHaveLength(1)
      expect(html).toContain("Know before you go")
      expect(text).toContain(KNOW_BEFORE_YOU_GO_INTRO)
      expect(html.indexOf("Know before you go")).toBeLessThan(
        html.indexOf("data-fan-tips")
      )
    }

    const qatarText = visibleText(qatar!)
    const qatarHtml = markup(qatar!)
    expect(fanTipsStatusText(qatar!)).toBe(QATAR_STATUS)
    expect(qatarText).toContain(
      "Based on 16 fan reports from r/GrandPrixTravel, November 2024 to November 2025. Last checked October 31, 2026."
    )
    expect(qatarText).toContain("What you can bring")
    expect(qatarText).toContain(
      "These are the rules for the 2026 race: the Lusail 2026 ticket terms, plus the 2024 itemised list. Lusail hasn't published a 2026 banned-items list."
    )
    expect(qatarHtml).toContain('href="https://www.lcsc.qa/"')
    expect(qatarText).toContain(
      "Source: Lusail International Circuit, 2026 ticket terms and 2024 itemised list."
    )
    expect(qatarText).toContain(
      "The 2027 Qatar Grand Prix is on the official F1 calendar for December 3–5, 2027. Session times are still to be confirmed. Check formula1.com before booking non-refundable travel."
    )
    expect(qatarHtml).toContain(
      'href="https://www.formula1.com/en/racing/2027/qatar"'
    )
    expect(qatarText).toContain(
      "In 2025 one fan's five-star Doha hotel booking was cancelled a week before the race, and the same fan passed on reports of another hotel doing the same."
    )
    expect(qatarText).toContain(
      "Fan report · November 2025 · r/GrandPrixTravel"
    )
    expect(qatarHtml).toContain('href="https://redd.it/1p00g1i"')
    expect(qatarText).toContain("Fan report · December 2024 and November 2025")
    expect(qatarText).not.toContain("Book refundable rooms if you can.")

    const abuDhabiText = visibleText(abuDhabi!)
    const abuDhabiHtml = markup(abuDhabi!)
    expect(fanTipsStatusText(abuDhabi!)).toBe(ABU_DHABI_STATUS)
    expect(abuDhabiText).toContain(
      "Based on reports from 13 fans on r/GrandPrixTravel, December 2024 to February 2026. Last checked October 31, 2026."
    )
    expect(abuDhabiHtml).toContain(
      '<h3 class="text-base font-semibold">What you can bring</h3>'
    )
    expect(abuDhabiHtml).toContain('href="https://www.abudhabigp.com/en/faq"')
    expect(abuDhabiText).toContain(
      "Sunscreen isn't on the 2026 banned list, and the circuit's terms (January 2025) ask every fan to look after their own sun protection and hydration."
    )
    expect(abuDhabiText).toContain("Parking at Yas Mall")
    expect(abuDhabiText).toContain(
      "No 2026 race-weekend rate has been published, so check yasmall.ae before you drive."
    )
    expect(abuDhabiText).toContain(
      "Dates and session times can change. Check formula1.com before booking non-refundable travel."
    )
    expect(abuDhabiText).toContain("Fan report · December 2025")
    expect(abuDhabiText).toContain(
      "Fan report · December 2024 and December 2025 · r/GrandPrixTravel: Taxi report, 2024, 2025 race thread"
    )
    expect(abuDhabiText).not.toContain("Fans wish they'd known")
    expect(abuDhabiText).not.toContain("(Jan 2025)")
  })

  it("renders the Las Vegas box with the authored status and its rules", () => {
    const lasVegas = fanTipsForRaceSlug(LAS_VEGAS_SLUG)
    expect(lasVegas).toBe(lasVegasGrandPrix2026FanTips)
    expect(lasVegas?.calendarVerifiedOn).toBe("2026-11-11")
    expect(visibleFanTipSlots(lasVegas!.slots)).toHaveLength(7)

    const html = markup(lasVegas!)
    const text = visibleText(lasVegas!)
    expect(html).toContain(`>${lasVegas!.heading}<`)
    expect(fanTipsStatusText(lasVegas!)).toBe(LAS_VEGAS_STATUS)
    expect(text).toContain(LAS_VEGAS_STATUS)
    expect(text).not.toMatch(BRACKET_ID)
    expect(text).not.toContain("Nov 11, 2026")
    expect(text).not.toContain("F1 has said it is monitoring")
    expect(html).toContain("https://f1lasvegasgp.com/plan/f1-az-guide/")
    expect(html).not.toContain("/api/redirect")
    for (const source of lasVegas!.sources) {
      expect(html).toContain(`href="${source.href}"`)
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')
    }
    expect(text).toContain(
      "In 2026, doors opened at 16:00 on Thursday and Friday and 13:30 on Saturday, local time. Last entry was 30 minutes after the last session."
    )
    expect(text).toContain(
      "Source: Las Vegas Grand Prix, 2026 A–Z Guide, checked October 31, 2026."
    )
    expect(text).toContain(
      "Clear bags only, no larger than 12 x 6 x 12 inches (about 30 x 15 x 30 cm), plus a small clutch up to 8 x 5 inches (about 20 x 13 cm)."
    )
    expect(text).toContain(
      "The 2027 Las Vegas Grand Prix is on the official F1 calendar for November 18–20, 2027. Session times are still to be confirmed. Check formula1.com before booking non-refundable travel."
    )
    expect(html).toContain(
      'href="https://www.formula1.com/en/racing/2027/las-vegas"'
    )
    expect(text).toContain("Fan report · March and November 2025")
    expect(text).not.toContain("doors open at 4 PM")
    expect(text).not.toContain("all sales are final")
  })

  it("links every fan post from an item line and none from a Sources list", () => {
    for (const tips of [
      fanTipsForRaceSlug(QATAR_SLUG)!,
      fanTipsForRaceSlug(ABU_DHABI_SLUG)!,
      fanTipsForRaceSlug(LAS_VEGAS_SLUG)!
    ]) {
      const html = markup(tips)
      const items = fanItems(tips)
      expect(items.length).toBeGreaterThan(0)
      expect(html.match(/data-fan-report-line=""/g)).toHaveLength(items.length)
      const linked = new Set(
        items.flatMap(item =>
          typeof item === "string" ? [] : item.report.posts.map(p => p.href)
        )
      )
      expect([...linked].sort()).toEqual(
        tips.sources.map(source => source.href).sort()
      )
      for (const post of tips.sources) {
        expect(html).toContain(`href="${post.href}"`)
      }
      for (const source of tips.officialSources ?? []) {
        expect(source.href).toMatch(/^https:\/\//)
        expect(tips.sources).not.toContainEqual(source)
      }
    }
  })

  it("does not render a bracketed placeholder or a bracket id", () => {
    const boxes = [
      fanTipsForRaceSlug(QATAR_SLUG),
      fanTipsForRaceSlug(ABU_DHABI_SLUG),
      fanTipsForRaceSlug(LAS_VEGAS_SLUG)
    ]
    for (const tips of boxes) {
      const text = visibleText(tips!)
      for (const marker of FORBIDDEN_COPY) {
        expect(text).not.toContain(marker)
      }
      expect(text).not.toContain(PUBLISH_DATE_PLACEHOLDER)
      expect(text).not.toMatch(/\[[^\]]*\s[^\]]*\]/)
      expect(text).not.toMatch(/\[[^\]]*[A-Za-z]{2,}[^\]]*\]/)
      expect(text).not.toMatch(BRACKET_ID)
      expect(text).not.toMatch(
        /\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b/
      )
    }
    expect(visibleText(boxes[0]!)).toContain("November 29, 2026")
    expect(visibleText(boxes[1]!)).toContain("November 11, 2026")
    expect(visibleText(boxes[2]!)).toContain("November 29, 2026")
  })
})

describe("fan report item line", () => {
  it("links the subreddit for one post and names each post for several", () => {
    const single = renderToStaticMarkup(
      createElement(FanReportLine, {
        report: {
          when: "December 2025",
          posts: [
            { label: "2025 race thread", href: "https://redd.it/1pgkmfc" }
          ]
        }
      })
    ).replace(/&#x27;/g, "'")
    expect(single).toContain("Fan report · December 2025 ·")
    expect(single).toContain(">r/GrandPrixTravel</a>")
    expect(single).toContain('href="https://redd.it/1pgkmfc"')
    expect(single).toContain('rel="noopener noreferrer"')

    const several = renderToStaticMarkup(
      createElement(FanReportLine, {
        report: {
          when: "2024 to 2026",
          posts: [
            { label: "2024 race thread", href: "https://redd.it/1h9sfco" },
            { label: "2025 race thread", href: "https://redd.it/1pgkmfc" }
          ]
        }
      })
    ).replace(/&#x27;/g, "'")
    expect(several.replace(/<[^>]+>/g, "")).toBe(
      "Fan report · 2024 to 2026 · r/GrandPrixTravel: 2024 race thread, 2025 race thread"
    )
    expect(several).toContain(">2024 race thread</a>, <a")
  })
})

const NEUTRAL_STATUS =
  "Dates and session times for this race can change. Check formula1.com before booking non-refundable travel."
const NEUTRAL_CALENDAR_HREF = "https://www.formula1.com/en/racing"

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
      expect(tips!.knowBeforeYouGo).toEqual(testCase.authored.knowBeforeYouGo)
      expect(fanTipsStatusText(tips!)).toBe(NEUTRAL_STATUS)
      expect(visibleText(tips!)).toContain(NEUTRAL_STATUS)
      expect(visibleText(tips!)).not.toContain("11 November 2026")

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
      }
      for (const group of tips.knowBeforeYouGo?.groups ?? []) {
        for (const source of group.sources) {
          expect(source.href).toMatch(/^https:\/\//)
          expect(html).toContain(`href="${source.href}"`)
          expect(html).toContain(`>${source.label}</a>`)
        }
      }
    }
  })
})
