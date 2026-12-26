import { describe, expect, it } from "vitest"
import { isRealIsoDate } from "@/lib/companion/dates"
import { provenanceSchema, sourceSchema } from "@/lib/companion/provenance"

const source = {
  url: "https://www.example.org/page",
  publisher: "Example Authority",
  licence: "Open licence"
}
const valid = {
  sources: [source],
  verified_at: "2026-12-24",
  review_by: "2027-06-24"
}

describe("isRealIsoDate", () => {
  it("accepts real days and rejects impossible or loose formats", () => {
    expect(isRealIsoDate("2028-02-29")).toBe(true)
    expect(isRealIsoDate("2027-02-29")).toBe(false)
    expect(isRealIsoDate("2026-02-30")).toBe(false)
    expect(isRealIsoDate("2026-13-01")).toBe(false)
    expect(isRealIsoDate("2026-1-1")).toBe(false)
    expect(isRealIsoDate("2026-12-24T00:00:00Z")).toBe(false)
  })
})

describe("provenanceSchema", () => {
  it("accepts a sourced record", () => {
    expect(provenanceSchema.safeParse(valid).success).toBe(true)
  })

  it("accepts review_by on the same day as verified_at", () => {
    const same = { ...valid, review_by: "2026-12-24" }
    expect(provenanceSchema.safeParse(same).success).toBe(true)
  })

  it("rejects an unsourced record", () => {
    expect(provenanceSchema.safeParse({ ...valid, sources: [] }).success).toBe(
      false
    )
    const { sources: _sources, ...withoutSources } = valid
    expect(provenanceSchema.safeParse(withoutSources).success).toBe(false)
  })

  it("rejects a missing verified_at or review_by", () => {
    const { verified_at: _v, ...noVerified } = valid
    const { review_by: _r, ...noReview } = valid
    expect(provenanceSchema.safeParse(noVerified).success).toBe(false)
    expect(provenanceSchema.safeParse(noReview).success).toBe(false)
  })

  it.each(["2026-02-30", "26-12-24", "2026/12/24", "tomorrow", ""])(
    "rejects malformed verified_at %s",
    value => {
      expect(
        provenanceSchema.safeParse({ ...valid, verified_at: value }).success
      ).toBe(false)
    }
  )

  it("rejects a malformed review_by", () => {
    expect(
      provenanceSchema.safeParse({ ...valid, review_by: "2027-02-30" }).success
    ).toBe(false)
  })

  it("rejects unknown keys", () => {
    expect(provenanceSchema.safeParse({ ...valid, extra: 1 }).success).toBe(
      false
    )
  })
})

describe("sourceSchema", () => {
  it("requires an https url, publisher and licence", () => {
    expect(sourceSchema.safeParse(source).success).toBe(true)
    expect(
      sourceSchema.safeParse({ ...source, url: "http://example.org" }).success
    ).toBe(false)
    expect(
      sourceSchema.safeParse({ ...source, url: "not a url" }).success
    ).toBe(false)
    expect(sourceSchema.safeParse({ ...source, publisher: "" }).success).toBe(
      false
    )
    expect(sourceSchema.safeParse({ ...source, licence: "" }).success).toBe(
      false
    )
  })

  it("accepts an optional fetched_at that must be a real date", () => {
    expect(
      sourceSchema.safeParse({ ...source, fetched_at: "2026-12-23" }).success
    ).toBe(true)
    expect(
      sourceSchema.safeParse({ ...source, fetched_at: "2026-12-33" }).success
    ).toBe(false)
  })
})
