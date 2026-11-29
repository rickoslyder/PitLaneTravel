import { describe, expect, it } from "vitest"
import { parseAirportCell, splitAirportCell } from "@/lib/travel-hub-rows"

function plainItems(html: string): string[] {
  return splitAirportCell(html).map(chunk =>
    chunk
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  )
}

describe("splitAirportCell", () => {
  it("keeps Mt. and St. abbreviations with the following name", () => {
    const fuji =
      '<a href="https://www.mtfuji-shizuokaairport.jp/english/">Mt. Fuji Shizuoka (FSZ)</a>'
    const petersburg = "St. Petersburg (LED) is the nearest airport."
    const louis = "St. Louis (STL); Kansas City (MCI)"
    expect(splitAirportCell(fuji)).toEqual([fuji])
    const led = splitAirportCell(petersburg)
    expect(led).toHaveLength(1)
    expect(led[0]).toContain("St. Petersburg")
    expect(splitAirportCell(louis)).toEqual([
      "St. Louis (STL)",
      "Kansas City (MCI)"
    ])
  })

  it("does not emit items of two characters or fewer", () => {
    const samples = [
      '<a href="https://www.mtfuji-shizuokaairport.jp/english/">Mt. Fuji Shizuoka (FSZ)</a>. Taxi from the airport.',
      "St. Petersburg (LED). Pulkovo is the nearest airport.",
      "St. Louis (STL); MidAmerica (BLV)",
      "Gateway: St. Louis downtown. See the circuit guide."
    ]
    for (const sample of samples) {
      const items = plainItems(sample)
      expect(items.length, sample).toBeGreaterThan(0)
      for (const item of items) {
        const token = item.replace(/[^A-Za-z0-9]+/g, "")
        expect(token.length, item).toBeGreaterThan(2)
      }
    }
  })

  it("still splits on a real sentence break or semicolon", () => {
    const chunks = splitAirportCell(
      "Singapore Changi (SIN). Seletar (XSP) is closer to the north."
    )
    expect(chunks).toHaveLength(2)
    expect(chunks[0]).toContain("SIN")
    expect(chunks[1]).toContain("XSP")
  })
})

describe("parseAirportCell", () => {
  it("keeps Mt. Fuji as one airport name", () => {
    const parsed = parseAirportCell(
      '<a href="https://www.mtfuji-shizuokaairport.jp/english/">Mt. Fuji Shizuoka (FSZ)</a>'
    )
    expect(parsed.airports).toHaveLength(1)
    expect(parsed.airports[0]?.name).toMatch(/Mt\. Fuji/)
    expect(parsed.airports[0]?.code).toBe("FSZ")
  })

  it("records the Sarthe LME business-aviation note and omits LME as a fly-in", () => {
    const parsed = parseAirportCell(
      '<a href="https://www.24h-lemans.com/en/practical-info/circuit-access">Paris-Charles de Gaulle Airport</a> (CDG); <a href="https://www.24h-lemans.com/en/practical-info/circuit-access">Paris-Orly Airport</a> (ORY); TGV from Paris to Le Mans. <a href="https://www.24h-lemans.com/en/practical-info/circuit-access">Le Mans-Arnage aerodrome</a> (LME) is business aviation only.'
    )
    expect(parsed.airports.map(airport => airport.code)).toEqual(["CDG", "ORY"])
    expect(parsed.notes.join(" ")).toMatch(/TGV from Paris to Le Mans/)
    expect(parsed.notes.join(" ")).toMatch(/Le Mans-Arnage aerodrome/)
    expect(parsed.notes.join(" ")).toMatch(/LME/)
    expect(parsed.airports.some(airport => airport.code === "LME")).toBe(false)
  })
})
