import { describe, expect, it } from "vitest"
import { NEWSLETTER_POSTAL_ADDRESS } from "@/config/newsletter"
import { checkFooter, GATE_FOOTER } from "./g6-footer"

const COMPLETE = {
  senderName: "PitLane Travel",
  postalAddress: NEWSLETTER_POSTAL_ADDRESS,
  unsubscribeUrl: "https://www.pitlanetravel.com/n/unsubscribe/test",
  preferencesUrl: "https://www.pitlanetravel.com/n/preferences/test",
  reasonLine:
    "You are receiving this because you subscribed to PitLane Travel updates."
}

describe("g6 footer", () => {
  it("passes a complete footer with the configured postal address", () => {
    const result = checkFooter(COMPLETE)
    expect(result.passed).toBe(true)
    expect(result.detail.postalAddress).toBe(NEWSLETTER_POSTAL_ADDRESS)
  })

  it("fails when the postal address is empty or whitespace", () => {
    for (const postalAddress of ["", "   ", "\n\t"]) {
      const result = checkFooter({
        ...COMPLETE,
        postalAddress
      })
      expect(result.passed).toBe(false)
      expect(result.holdReason).toMatch(/missing postal address/)
    }
  })

  it("fails when any element is missing", () => {
    for (const key of Object.keys(COMPLETE) as Array<keyof typeof COMPLETE>) {
      const result = checkFooter({ ...COMPLETE, [key]: null })
      expect(result.passed).toBe(false)
      expect(result.holdReason).toMatch(/incomplete/)
    }
  })

  it("fails when the sender identity is not PitLane Travel", () => {
    const result = checkFooter({ ...COMPLETE, senderName: "Somewhere Else" })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/sender identity/)
  })

  it("exposes the gate name", () => {
    expect(GATE_FOOTER).toBe("g6_footer")
  })
})
