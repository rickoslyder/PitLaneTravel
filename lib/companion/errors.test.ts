import { describe, expect, it } from "vitest"
import {
  COMPANION_ERROR_TAGS,
  CompanionFailure,
  companionErrors,
  isCompanionError,
  toPublicError
} from "@/lib/companion/errors"

describe("companion errors", () => {
  const all = [
    companionErrors.validation("country BE", "sources: required"),
    companionErrors.notFound("circuit", "nowhere"),
    companionErrors.unresolvedCountry("Narnia"),
    companionErrors.staleRecord("country BE", "2027-01-01"),
    companionErrors.bridge("world_plugs BE", "unparseable voltage"),
    companionErrors.feedUnavailable("weather", "connection refused")
  ]

  it("covers every tag exactly once", () => {
    expect(all.map(error => error._tag).sort()).toEqual(
      [...COMPANION_ERROR_TAGS].sort()
    )
  })

  it("keeps internals out of the human message and next action", () => {
    for (const error of all) {
      expect(error.humanMessage.length).toBeGreaterThan(0)
      expect(error.nextAction.length).toBeGreaterThan(0)
      for (const text of [error.humanMessage, error.nextAction]) {
        expect(text).not.toContain(error.detail)
        expect(text).not.toMatch(
          /\bat\s+\S+:\d+|Error:|undefined|world_plugs|zod|\/home\//i
        )
      }
    }
  })

  it("exposes only the public fields to visitors", () => {
    const publicError = toPublicError(all[0])
    expect(Object.keys(publicError).sort()).toEqual([
      "_tag",
      "humanMessage",
      "nextAction"
    ])
  })

  it("narrows with isCompanionError and wraps in CompanionFailure", () => {
    expect(isCompanionError(all[1])).toBe(true)
    expect(isCompanionError(new Error("boom"))).toBe(false)
    expect(isCompanionError(null)).toBe(false)
    expect(
      isCompanionError({ _tag: "Other", humanMessage: "x", nextAction: "y" })
    ).toBe(false)
    const failure = new CompanionFailure(all[1])
    expect(failure.companion._tag).toBe("CompanionNotFoundError")
    expect(failure.message).toContain("CompanionNotFoundError")
  })
})
