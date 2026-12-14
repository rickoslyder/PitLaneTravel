import { describe, expect, it } from "vitest"
import {
  checkFooter,
  GATE_FOOTER,
  POSTAL_ADDRESS_PLACEHOLDER
} from "./g6-footer"

const COMPLETE = {
  senderName: "PitLane Travel",
  postalAddress: "1 Example Street, London",
  unsubscribeUrl: "https://www.pitlanetravel.com/n/unsubscribe/test",
  preferencesUrl: "https://www.pitlanetravel.com/n/preferences/test",
  reasonLine:
    "You are receiving this because you subscribed to PitLane Travel updates."
}

describe("g6 footer", () => {
  it("passes a complete footer with a real postal address", () => {
    expect(checkFooter(COMPLETE).passed).toBe(true)
  })

  it("fails when the postal address is the placeholder", () => {
    const result = checkFooter({
      ...COMPLETE,
      postalAddress: POSTAL_ADDRESS_PLACEHOLDER
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/placeholder/)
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

  it("exposes the placeholder constant and gate name", () => {
    expect(POSTAL_ADDRESS_PLACEHOLDER).toBe("[POSTAL ADDRESS PENDING]")
    expect(GATE_FOOTER).toBe("g6_footer")
  })
})
