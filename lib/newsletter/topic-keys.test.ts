import { describe, expect, it } from "vitest"
import {
  CHANGE_TYPE_SLUGS,
  SERIES_SLUGS,
  circuitKeyFromName,
  formatTopicKey,
  isValidPreferenceKey,
  itemMatchesPreferences,
  parseTopicKey,
  pathForTopicKey
} from "./topic-keys"

describe("parseTopicKey", () => {
  it("parses a well-formed key into kind and slug", () => {
    expect(parseTopicKey("series:f1")).toEqual({ kind: "series", slug: "f1" })
    expect(parseTopicKey("circuit:circuit-de-spa-francorchamps")).toEqual({
      kind: "circuit",
      slug: "circuit-de-spa-francorchamps"
    })
    expect(parseTopicKey("type:on-sale")).toEqual({
      kind: "type",
      slug: "on-sale"
    })
    expect(parseTopicKey("race:belgian-grand-prix-2027-f1-2027")).toEqual({
      kind: "race",
      slug: "belgian-grand-prix-2027-f1-2027"
    })
  })

  it("round-trips through formatTopicKey", () => {
    for (const key of [
      "series:motogp",
      "circuit:silverstone-circuit",
      "type:cancelled"
    ]) {
      const parsed = parseTopicKey(key)
      expect(parsed).not.toBeNull()
      expect(formatTopicKey(parsed!.kind, parsed!.slug)).toBe(key)
    }
  })

  it("rejects malformed keys", () => {
    expect(parseTopicKey("")).toBeNull()
    expect(parseTopicKey("series")).toBeNull()
    expect(parseTopicKey("series:")).toBeNull()
    expect(parseTopicKey(":f1")).toBeNull()
    expect(parseTopicKey("Series:f1")).toBeNull()
    expect(parseTopicKey("series:F1")).toBeNull()
    expect(parseTopicKey("series:f1 ")).toBeNull()
    expect(parseTopicKey("series:formula 1")).toBeNull()
    expect(parseTopicKey("series:f_1")).toBeNull()
    expect(parseTopicKey("foo:f1")).toBeNull()
  })
})

describe("isValidPreferenceKey", () => {
  it("accepts known series, circuit and change-type keys", () => {
    for (const slug of SERIES_SLUGS) {
      expect(isValidPreferenceKey(formatTopicKey("series", slug))).toBe(true)
    }
    for (const slug of CHANGE_TYPE_SLUGS) {
      expect(isValidPreferenceKey(formatTopicKey("type", slug))).toBe(true)
    }
    expect(isValidPreferenceKey("circuit:circuit-de-monaco")).toBe(true)
  })

  it("rejects race keys as preferences", () => {
    expect(isValidPreferenceKey("race:belgian-grand-prix-2027-f1-2027")).toBe(
      false
    )
  })

  it("rejects unknown series and change-type slugs", () => {
    expect(isValidPreferenceKey("series:nascar")).toBe(false)
    expect(isValidPreferenceKey("type:price-cut")).toBe(false)
  })

  it("rejects uppercase, spaces and bad format", () => {
    expect(isValidPreferenceKey("series:F1")).toBe(false)
    expect(isValidPreferenceKey("circuit:Circuit de Monaco")).toBe(false)
    expect(isValidPreferenceKey("type:on sale")).toBe(false)
    expect(isValidPreferenceKey("f1")).toBe(false)
  })
})

describe("circuitKeyFromName", () => {
  it("slugifies a circuit name into a circuit key", () => {
    expect(circuitKeyFromName("Circuit de Spa-Francorchamps")).toBe(
      "circuit:circuit-de-spa-francorchamps"
    )
    expect(circuitKeyFromName("Silverstone Circuit")).toBe(
      "circuit:silverstone-circuit"
    )
  })
})

describe("pathForTopicKey", () => {
  it("maps circuit, race and series keys to their site paths", () => {
    expect(pathForTopicKey("circuit:circuit-de-monaco")).toBe(
      "/circuits/circuit-de-monaco"
    )
    expect(pathForTopicKey("race:belgian-grand-prix-2027-f1-2027")).toBe(
      "/races/belgian-grand-prix-2027-f1-2027"
    )
    expect(pathForTopicKey("series:f1")).toBe("/series/f1")
  })

  it("returns null for change types and malformed keys", () => {
    expect(pathForTopicKey("type:on-sale")).toBeNull()
    expect(pathForTopicKey("nonsense")).toBeNull()
  })
})

describe("itemMatchesPreferences", () => {
  const spa = "circuit-de-spa-francorchamps"

  it("matches when the reader chose everything", () => {
    const item = { series: "f1", circuit: spa, type: "on-sale" }
    expect(itemMatchesPreferences(item, [])).toBe(true)
  })

  it("matches a series choice regardless of the item circuit", () => {
    const item = { series: "f1", circuit: spa, type: "on-sale" }
    expect(itemMatchesPreferences(item, ["series:f1"])).toBe(true)
  })

  it("matches a circuit choice regardless of the item series", () => {
    const item = { series: "f1", circuit: spa, type: "on-sale" }
    expect(itemMatchesPreferences(item, [`circuit:${spa}`])).toBe(true)
  })

  it("does not match a series choice the item does not have", () => {
    const item = { series: "f1", circuit: spa, type: "on-sale" }
    expect(itemMatchesPreferences(item, ["series:motogp"])).toBe(false)
  })

  it("treats series and circuit as OR, not AND", () => {
    const item = {
      series: "f1",
      circuit: "silverstone-circuit",
      type: "on-sale"
    }
    // Reader follows f1 but chose only Silverstone as a circuit: the f1 match
    // alone is enough, even though the item circuit is not Silverstone.
    expect(
      itemMatchesPreferences(item, ["series:f1", "circuit:silverstone-circuit"])
    ).toBe(true)
  })

  it("defaults to accepting all change types when none are chosen", () => {
    const item = { series: "f1", circuit: spa, type: "cancelled" }
    expect(itemMatchesPreferences(item, ["series:f1"])).toBe(true)
  })

  it("filters by change type when the reader narrows", () => {
    const item = { series: "f1", circuit: spa, type: "on-sale" }
    expect(itemMatchesPreferences(item, ["series:f1", "type:cancelled"])).toBe(
      false
    )
    expect(itemMatchesPreferences(item, ["series:f1", "type:on-sale"])).toBe(
      true
    )
  })

  it("requires a type match even when the reader chose everything", () => {
    const item = { series: "f1", circuit: spa, type: "on-sale" }
    expect(itemMatchesPreferences(item, ["type:cancelled"])).toBe(false)
    expect(itemMatchesPreferences(item, ["type:on-sale"])).toBe(true)
  })

  it("never matches an item with a null type against a narrowed type", () => {
    const item = { series: "f1", circuit: spa, type: null }
    expect(itemMatchesPreferences(item, ["type:on-sale"])).toBe(false)
  })
})
