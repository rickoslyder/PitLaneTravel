import { describe, expect, it } from "vitest"
import { azerbaijanGp2027Faq } from "@/data/guides/azerbaijan-grand-prix-2027-faq"
import { f1TicketSaleFaq } from "@/data/guides/f1-2027-ticket-on-sale-faq"
import { wecLaunchWeekFaq } from "@/data/guides/wec-2027-launch-week-faq"
import { getGuide } from "./guides"

function visibleFaq(body: string): Array<{ name: string; text: string }> {
  const heading = body.match(/\n## FAQs?\n/)
  if (!heading || heading.index === undefined) return []
  const start = heading.index + heading[0].length
  const changeLog = body.indexOf("\n## Change log\n", start)
  const faq = body.slice(start, changeLog >= 0 ? changeLog : body.length)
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
      }
    ] as const

    for (const { slug, faq } of cases) {
      const guide = getGuide(slug)
      expect(guide).not.toBeNull()
      expect(faq["@type"]).toBe("FAQPage")
      const visible = visibleFaq(guide!.body)
      expect(visible).toHaveLength(faq.mainEntity.length)
      faq.mainEntity.forEach((entity, index) => {
        expect(entity.name).toBe(visible[index].name)
        expect(entity.acceptedAnswer.text).toBe(visible[index].text)
      })
    }
  })
})
