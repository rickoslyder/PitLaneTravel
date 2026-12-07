import { describe, expect, it } from "vitest"
import { INDY_500_FIRST_TIMER_FACTS } from "@/data/guides/indianapolis-500-2027-first-timer-guide-facts"
import { getGuide } from "./guides"
import { resolveGuideFacts, unresolvedGuideFactTokens } from "./guide-facts"

describe("guide facts", () => {
  const cooler = INDY_500_FIRST_TIMER_FACTS["indy-500-cooler-size"]
  const shuttle = INDY_500_FIRST_TIMER_FACTS["indy-500-shuttle-pass-line"]

  it("swaps known tokens and leaves component slots and unknown tokens alone", () => {
    expect(
      resolveGuideFacts("Coolers up to {{indy-500-cooler-size}} are allowed.")
    ).toBe(`Coolers up to ${cooler} are allowed.`)
    expect(
      resolveGuideFacts(
        "{{indy-500-fan-reports}} {{f1-2027-ticket-sales}} {{nope}} plain"
      )
    ).toBe("{{indy-500-fan-reports}} {{f1-2027-ticket-sales}} {{nope}} plain")
    expect(
      unresolvedGuideFactTokens(
        "{{indy-500-cooler-size}} {{indy-500-fan-reports}} {{nope}} {{nope}}"
      )
    ).toEqual(["indy-500-fan-reports", "nope"])
  })

  it("keeps the cooler size and the shuttle-pass line in one constant each", () => {
    const guide = getGuide("indianapolis-500-2027-first-timer-guide")
    expect(guide).not.toBeNull()
    expect(guide!.body.split("{{indy-500-cooler-size}}")).toHaveLength(4)
    expect(guide!.body.split("{{indy-500-shuttle-pass-line}}")).toHaveLength(2)
    expect(guide!.body).not.toContain(cooler)
    expect(guide!.body).not.toContain(shuttle)

    const body = resolveGuideFacts(guide!.body)
    expect(body).not.toContain("{{indy-500-cooler-size}}")
    expect(body).not.toContain("{{indy-500-shuttle-pass-line}}")
    expect(body).toContain(`Coolers up to ${cooler} are allowed.`)
    expect(body).toContain(`- A cooler up to ${cooler}, hard or soft.`)
    expect(body).toContain(`Yes, up to ${cooler}. No glass.`)
    expect(body).toContain(`- ${shuttle}\n`)
    expect(unresolvedGuideFactTokens(body)).toEqual(["indy-500-fan-reports"])

    for (const value of Object.values(INDY_500_FIRST_TIMER_FACTS)) {
      expect(value).not.toMatch(/["\\{}<>]/)
      expect(value.trim()).toBe(value)
    }
  })
})
