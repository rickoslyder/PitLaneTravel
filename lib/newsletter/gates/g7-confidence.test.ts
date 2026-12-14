import { describe, expect, it } from "vitest"
import { checkConfidence, GATE_CONFIDENCE } from "./g7-confidence"
import { validItem } from "./test-utils"

describe("g7 confidence", () => {
  it("passes a high-confidence item with a primary source", () => {
    expect(checkConfidence(validItem()).passed).toBe(true)
  })

  it("fails a medium-confidence item", () => {
    const result = checkConfidence(validItem({ confidence: "medium" }))
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/not high/)
  })

  it("fails a low-confidence item", () => {
    const result = checkConfidence(validItem({ confidence: "low" }))
    expect(result.passed).toBe(false)
  })

  it("fails a missing confidence", () => {
    const result = checkConfidence(validItem({ confidence: null }))
    expect(result.passed).toBe(false)
  })

  it("fails a high item with no primary source", () => {
    const result = checkConfidence(
      validItem({ confidence: "high", officialSourceUrl: null })
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/primary source/)
  })

  it("requires a second source for a move", () => {
    const item = validItem({
      changeType: "date-moved",
      secondarySourceUrl: null
    })
    expect(checkConfidence(item).passed).toBe(false)
  })

  it("requires a second source for a cancellation", () => {
    const item = validItem({
      changeType: "cancelled",
      secondarySourceUrl: null
    })
    expect(checkConfidence(item).passed).toBe(false)
  })

  it("passes a move with both sources", () => {
    const item = validItem({
      changeType: "date-moved",
      secondarySourceUrl: "https://example.com/second"
    })
    expect(checkConfidence(item).passed).toBe(true)
  })

  it("exposes the gate name", () => {
    expect(GATE_CONFIDENCE).toBe("g7_confidence")
  })
})
