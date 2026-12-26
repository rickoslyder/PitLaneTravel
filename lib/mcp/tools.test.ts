import { describe, expect, it, vi } from "vitest"
import grandstandsSeed from "@/data/seeds/grandstands.json"
import {
  GRANDSTAND_GUIDE_CHECKED_ON,
  grandstandCircuitSlugs
} from "@/lib/mcp/grandstands"
import { isMcpErrorTag } from "@/lib/mcp/results"
import { MCP_TOOLS, callTool, findTool, listTools } from "@/lib/mcp/registry"
import { testContext } from "@/lib/mcp/testing"

type Structured = Record<string, any>

async function run(
  name: string,
  args: unknown,
  context = testContext()
): Promise<{ data: Structured; text: string; isError: boolean }> {
  const result = await callTool(findTool(name)!, args, context)
  return {
    data: result.structuredContent as Structured,
    text: result.content[0].text,
    isError: result.isError ?? false
  }
}

function expectProvenance(data: Structured) {
  const { provenance } = data
  expect(provenance.sources.length).toBeGreaterThan(0)
  for (const source of provenance.sources) {
    expect(source.url).toMatch(/^https:\/\//)
    expect(source.publisher).toBeTruthy()
  }
  expect(provenance.checked_on).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  expect(typeof provenance.stale).toBe("boolean")
}

function expectError(
  result: { data: Structured; isError: boolean },
  tag: string
) {
  expect(result.isError).toBe(true)
  expect(result.data.ok).toBe(false)
  expect(result.data.error.tag).toBe(tag)
  expect(isMcpErrorTag(result.data.error.tag)).toBe(true)
  expect(result.data.error.message).toBeTruthy()
  expect(result.data.error.next_action).toBeTruthy()
}

describe("tools/list", () => {
  it("lists the six tools with object schemas and worked examples", () => {
    const tools = listTools()
    expect(tools.map(t => t.name)).toEqual([
      "find_races",
      "get_race",
      "get_practicalities",
      "get_packing_list",
      "compare_grandstands",
      "get_weather_outlook"
    ])
    for (const tool of tools) {
      expect(tool.inputSchema.type).toBe("object")
      expect(tool.inputSchema.additionalProperties).toBe(false)
      expect(tool.description).toContain("Example:")
      expect(tool.annotations.readOnlyHint).toBe(true)
    }
  })

  it("advertises exactly what each validator accepts", () => {
    for (const tool of MCP_TOOLS) {
      const listed = listTools().find(t => t.name === tool.name)!
      expect(Object.keys(listed.inputSchema.properties!)).toEqual(
        Object.keys(tool.inputSchema.shape)
      )
      for (const [key, field] of Object.entries(tool.inputSchema.shape)) {
        expect(
          listed.inputSchema.required?.includes(key) ?? false,
          `${tool.name}.${key}`
        ).toBe(!field.isOptional())
      }
      expect(tool.inputSchema.safeParse(tool.example.arguments).success).toBe(
        true
      )
    }
  })
})

describe("invalid input", () => {
  it.each([
    ["find_races", { limit: 500 }],
    ["get_race", {}],
    ["get_practicalities", { place: "Spa", origin: "AU" }],
    ["get_packing_list", { race: "" }],
    ["compare_grandstands", { circuit: "Monza", colour: "red" }],
    ["get_weather_outlook", { place: "Suzuka", month: 13 }]
  ])("%s rejects bad arguments with a tagged error", async (name, args) => {
    const result = await run(name, args)
    expectError(result, "McpInvalidInputError")
    expect(result.text).toContain("Example:")
  })

  it("rejects an unknown series", async () => {
    expectError(
      await run("find_races", { series: "DTM" }),
      "McpInvalidInputError"
    )
  })
})

describe("unknown places", () => {
  it.each([
    ["get_race", { race: "Atlantis Grand Prix" }],
    ["get_packing_list", { race: "Atlantis" }],
    ["get_practicalities", { place: "Atlantis" }],
    ["compare_grandstands", { circuit: "Atlantis" }]
  ])("%s says it was not found", async (name, args) => {
    expectError(await run(name, args), "McpNotFoundError")
  })

  it("offers choices when a name matches several circuits", async () => {
    const result = await run("get_race", { race: "Italy" })
    expectError(result, "McpAmbiguousQueryError")
    expect(result.data.error.candidates.length).toBeGreaterThan(1)
  })

  it("asks for a month when weather has no race to anchor it", async () => {
    expectError(
      await run("get_weather_outlook", { place: "Atlantis" }),
      "McpInvalidInputError"
    )
  })

  it("names the circuits it can compare when a guide is missing", async () => {
    const result = await run("compare_grandstands", { circuit: "Jerez" })
    expectError(result, "McpNotFoundError")
    expect(result.data.error.candidates.map((c: any) => c.value)).toContain(
      "autodromo-nazionale-monza"
    )
  })

  it("carries no internal wording in any grandstand answer", async () => {
    for (const circuit of grandstandCircuitSlugs()) {
      const result = await callTool(
        findTool("compare_grandstands")!,
        { circuit },
        testContext()
      )
      expect(result.isError ?? false, circuit).toBe(false)
      expect(JSON.stringify(result), circuit).not.toMatch(
        /gbrain|fact[- ]check|\/workspace/i
      )
    }
  })
})

describe("tool answers", () => {
  it("find_races filters and reports provenance", async () => {
    const { data } = await run("find_races", {
      series: "MotoGP",
      country: "ES",
      limit: 2
    })
    expect(data.races).toHaveLength(2)
    expect(data.truncated).toBe(true)
    expect(data.races.every((r: any) => r.series === "motogp")).toBe(true)
    expectProvenance(data)
  })

  it("get_race gathers one weekend", async () => {
    const { data } = await run("get_race", {
      race: "japanese-grand-prix-2027-f1-2027"
    })
    expect(data.race.circuit_slug).toBe("suzuka-international-racing-course")
    expect(data.weather.is_forecast).toBe(false)
    expect(data.emergency.general).toBeTruthy()
    expectProvenance(data)
  })

  it("get_practicalities takes a country code", async () => {
    const { data } = await run("get_practicalities", { place: "JP" })
    expect(data.resolved_as).toBe("country")
    expect(data.plugs.adapters).toHaveLength(3)
    expectProvenance(data)
  })

  it("get_packing_list names the other races at a circuit", async () => {
    const { data, text } = await run("get_packing_list", { race: "Spa" })
    expect(data.race.series).toBe("wec")
    expect(data.other_matches.map((r: any) => r.series)).toContain("f1")
    expect(text).toContain("Also matched")
    const f1 = await run("get_packing_list", { race: "Spa", series: "F1" })
    expect(f1.data.race.series).toBe("f1")
    expectProvenance(data)
  })

  it("compare_grandstands filters by roof", async () => {
    const { data } = await run("compare_grandstands", {
      circuit: "Monza",
      cover: "uncovered"
    })
    expect(data.stands.every((s: any) => s.roof === "no")).toBe(true)
    expect(data.matched).toBeLessThan(data.total_stands)
    expectProvenance(data)
  })

  it("get_weather_outlook never calls normals a forecast", async () => {
    const { data, text } = await run("get_weather_outlook", {
      place: "Suzuka",
      month: 4
    })
    expect(data.weather.is_forecast).toBe(false)
    expect(text).toContain("not a forecast")
    expectProvenance(data)
  })

  it("gives a labelled forecast inside the window", async () => {
    const now = new Date("2027-04-05T12:00:00.000Z")
    const resolveRaceId = vi.fn(async () => "race-id")
    const { data } = await run(
      "get_weather_outlook",
      { place: "japanese-grand-prix-2027-f1-2027" },
      testContext({
        now,
        resolveRaceId,
        weatherStore: {
          readForecastRows: async () => [
            {
              date: new Date("2027-04-11T00:00:00.000Z"),
              tempMax: "18",
              tempMin: "9",
              precip: "0",
              precipProb: "10",
              conditions: "Clear",
              updatedAt: new Date("2027-04-05T06:00:00.000Z")
            }
          ]
        }
      })
    )
    expect(data.weather.kind).toBe("forecast")
    expect(data.provenance.live_feeds[0].is_forecast).toBe(true)
    expect(resolveRaceId).toHaveBeenCalledWith(
      "japanese-grand-prix-2027-f1-2027"
    )
  })

  it("falls back to normals when the race id cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const { data } = await run(
      "get_weather_outlook",
      { place: "japanese-grand-prix-2027-f1-2027" },
      testContext({
        now: new Date("2027-04-05T12:00:00.000Z"),
        resolveRaceId: async () => {
          throw new Error("database down")
        }
      })
    )
    expect(data.weather.kind).toBe("historical_normals")
    vi.restoreAllMocks()
  })

  it("skips the database outside the forecast window", async () => {
    const resolveRaceId = vi.fn(async () => "race-id")
    await run(
      "get_race",
      { race: "Japanese Grand Prix" },
      testContext({ resolveRaceId })
    )
    expect(resolveRaceId).not.toHaveBeenCalled()
  })

  it("reads two letters as a country code", async () => {
    const { data } = await run("get_practicalities", { place: "FR" })
    expect(data.resolved_as).toBe("country")
    expect(data.country.code).toBe("FR")
  })

  it("marks records stale once their review date passes", async () => {
    const { data, text } = await run(
      "get_practicalities",
      { place: "Japan" },
      testContext({ now: new Date("2030-01-01T00:00:00.000Z") })
    )
    expect(data.provenance.stale).toBe(true)
    expect(text).toContain("Stale:")
  })

  it("keeps the grandstand check date in step with the seed file", () => {
    expect(grandstandsSeed._note).toContain(GRANDSTAND_GUIDE_CHECKED_ON)
  })
})
