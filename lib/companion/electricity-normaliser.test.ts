import { describe, expect, it } from "vitest"
import {
  cleanElectricityText,
  parseFrequency,
  parseVoltage
} from "@/lib/companion/electricity-normaliser"

describe("parseVoltage", () => {
  it("parses a plain value and keeps the raw string", () => {
    expect(parseVoltage("230 V")).toEqual({
      raw: "230 V",
      nominal_v: [230],
      min_v: 230,
      max_v: 230
    })
  })

  it("handles non-breaking spaces and trailing spaces", () => {
    expect(parseVoltage("120\u00a0V")?.nominal_v).toEqual([120])
    expect(parseVoltage("230 V ")?.nominal_v).toEqual([230])
    expect(parseVoltage("120\u00a0V")?.raw).toBe("120\u00a0V")
  })

  it("parses lists in either separator style, ascending", () => {
    expect(parseVoltage("220 V, 110 V")?.nominal_v).toEqual([110, 220])
    expect(parseVoltage("220 V 110 V")?.nominal_v).toEqual([110, 220])
    expect(parseVoltage("115 V, 230 V")).toMatchObject({
      min_v: 115,
      max_v: 230
    })
  })

  it("parses ranges and slashes", () => {
    expect(parseVoltage("100-240 V")?.nominal_v).toEqual([100, 240])
    expect(parseVoltage("220–240 V")?.nominal_v).toEqual([220, 240])
    expect(parseVoltage("110/220 V")?.nominal_v).toEqual([110, 220])
  })

  it("rejects text with no usable voltage", () => {
    expect(parseVoltage("")).toBeNull()
    expect(parseVoltage("varies")).toBeNull()
    expect(parseVoltage("5 V")).toBeNull()
    expect(parseVoltage("12000 V")).toBeNull()
  })
})

describe("parseFrequency", () => {
  it("parses 50 and 60 Hz with odd spacing", () => {
    expect(parseFrequency("50 Hz")?.hz).toEqual([50])
    expect(parseFrequency("50\u00a0Hz")?.hz).toEqual([50])
    expect(parseFrequency(" 60 Hz")?.hz).toEqual([60])
    expect(parseFrequency("50 Hz, 60 Hz")?.hz).toEqual([50, 60])
  })

  it("keeps the raw string", () => {
    expect(parseFrequency("50\u00a0Hz")?.raw).toBe("50\u00a0Hz")
  })

  it("rejects anything that is not 50 or 60 Hz", () => {
    expect(parseFrequency("")).toBeNull()
    expect(parseFrequency("400 Hz")).toBeNull()
    expect(parseFrequency("fast")).toBeNull()
  })
})

describe("cleanElectricityText", () => {
  it("normalises exotic spaces", () => {
    expect(cleanElectricityText(" 50\u00a0\u00a0Hz ")).toBe("50 Hz")
  })
})
