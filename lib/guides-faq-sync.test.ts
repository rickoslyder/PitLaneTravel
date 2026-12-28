import { describe, expect, it } from "vitest"
import { azerbaijanGp2027Faq } from "@/data/guides/azerbaijan-grand-prix-2027-faq"
import { f1TicketSaleFaq } from "@/data/guides/f1-2027-ticket-on-sale-faq"
import { hondaIndy200MidOhio2027Faq } from "@/data/guides/honda-indy-200-mid-ohio-2027-planner-faq"
import { indianapolis5002027FirstTimerFaq } from "@/data/guides/indianapolis-500-2027-first-timer-guide-faq"
import { indycarRaceTripCost2027Faq } from "@/data/guides/indycar-race-trip-cost-2027-faq"
import { indycar2027TicketOnSaleFaq } from "@/data/guides/indycar-2027-ticket-on-sale-dates-faq"
import { indycarPhoenix2027Faq } from "@/data/guides/indycar-phoenix-2027-planner-faq"
import { kansasSpeedway2027WeekendFaq } from "@/data/guides/kansas-speedway-2027-indycar-nascar-weekend-guide-faq"
import { longBeachGp2027Faq } from "@/data/guides/long-beach-grand-prix-2027-tickets-travel-guide-faq"
import { barberIndycar2027Faq } from "@/data/guides/barber-indycar-2027-tickets-travel-planner-faq"
import { detroitGp2027Faq } from "@/data/guides/detroit-grand-prix-2027-tickets-travel-guide-faq"
import { britishMotogpSilverstone2027Faq } from "@/data/guides/british-motogp-silverstone-2027-tickets-travel-guide-faq"
import { monacoGp2027Faq } from "@/data/guides/monaco-grand-prix-2027-tickets-travel-guide-faq"
import { motogpSachsenring2027Faq } from "@/data/guides/motogp-sachsenring-2027-tickets-travel-guide-faq"
import { sixHoursOfSpa2027Faq } from "@/data/guides/6-hours-of-spa-2027-tickets-planner-faq"
import { wecLaunchWeekFaq } from "@/data/guides/wec-2027-launch-week-faq"
import { resolveGuideFacts } from "@/lib/guide-facts"
import { getGuide } from "./guides"

function visibleFaq(body: string): Array<{ name: string; text: string }> {
  const heading = body.match(/\n## (?:FAQs?|Frequently asked questions)\n/)
  if (!heading || heading.index === undefined) return []
  const start = heading.index + heading[0].length
  const nextHeading = body.indexOf("\n## ", start)
  const faq = body.slice(start, nextHeading >= 0 ? nextHeading : body.length)
  return faq
    .split(/\n\*\*/)
    .map(block => block.trim())
    .filter(Boolean)
    .map(block => {
      const [nameLine, ...answerLines] = block.split("\n")
      return {
        name: nameLine.replace(/\*\*$/, "").trim(),
        text: answerLines.join("\n").trim()
      }
    })
}

describe("2027 ticket guide FAQ sync", () => {
  it("matches visible FAQ copy to FAQPage JSON-LD", () => {
    const cases = [
      {
        slug: "f1-2027-ticket-on-sale-dates",
        faq: f1TicketSaleFaq
      },
      {
        slug: "wec-2027-launch-week",
        faq: wecLaunchWeekFaq
      },
      {
        slug: "azerbaijan-grand-prix-2027-tickets-travel",
        faq: azerbaijanGp2027Faq
      },
      {
        slug: "indianapolis-500-2027-first-timer-guide",
        faq: indianapolis5002027FirstTimerFaq
      },
      {
        slug: "indycar-2027-ticket-on-sale-dates",
        faq: indycar2027TicketOnSaleFaq
      },
      {
        slug: "6-hours-of-spa-2027-tickets-planner",
        faq: sixHoursOfSpa2027Faq
      },
      {
        slug: "motogp-sachsenring-2027-tickets-travel-guide",
        faq: motogpSachsenring2027Faq
      },
      {
        slug: "honda-indy-200-mid-ohio-2027-planner",
        faq: hondaIndy200MidOhio2027Faq
      },
      {
        slug: "indycar-phoenix-2027-planner",
        faq: indycarPhoenix2027Faq
      },
      {
        slug: "kansas-speedway-2027-indycar-nascar-weekend-guide",
        faq: kansasSpeedway2027WeekendFaq
      },
      {
        slug: "long-beach-grand-prix-2027-tickets-travel-guide",
        faq: longBeachGp2027Faq
      },
      {
        slug: "barber-indycar-2027-tickets-travel-planner",
        faq: barberIndycar2027Faq
      },
      {
        slug: "detroit-grand-prix-2027-tickets-travel-guide",
        faq: detroitGp2027Faq
      },
      {
        slug: "british-motogp-silverstone-2027-tickets-travel-guide",
        faq: britishMotogpSilverstone2027Faq
      },
      {
        slug: "monaco-grand-prix-2027-tickets-travel-guide",
        faq: monacoGp2027Faq
      },
      {
        slug: "indycar-race-trip-cost-2027",
        faq: indycarRaceTripCost2027Faq
      }
    ] as const

    for (const { slug, faq } of cases) {
      const guide = getGuide(slug)
      expect(guide).not.toBeNull()
      expect(faq["@type"]).toBe("FAQPage")
      const visible = visibleFaq(resolveGuideFacts(guide!.body))
      expect(visible).toHaveLength(faq.mainEntity.length)
      faq.mainEntity.forEach((entity, index) => {
        expect(entity.name).toBe(visible[index].name)
        expect(entity.acceptedAnswer.text).toBe(visible[index].text)
      })
    }
  })

  it("reads each FAQ section only up to the next heading", () => {
    const tracker = getGuide("indycar-2027-ticket-on-sale-dates")!
    const visible = visibleFaq(resolveGuideFacts(tracker.body))
    expect(visible.map(item => item.name)).toEqual([
      "Which IndyCar races have tickets on sale for 2027?",
      "Which races aren't on sale yet?",
      "Why is the price blank for some races?",
      "What is the cheapest IndyCar ticket?",
      "Is there a single-day ticket for St. Petersburg?",
      "Where should I buy?"
    ])
    expect(visible.at(-1)!.text).not.toContain("Sources")
    expect(indycar2027TicketOnSaleFaq.mainEntity).toHaveLength(6)
    expect(indianapolis5002027FirstTimerFaq.mainEntity).toHaveLength(6)
  })
})
