import { describe, expect, it } from "vitest"
import { formatDistanceKm } from "@/lib/format-distance"
import { formatRainfall, formatTemperature } from "@/lib/companion/format"
import { splitMeasurements } from "@/lib/units/measure"

/** The whole text as one reading. */
function read(text: string, reading: "metric" | "imperial") {
  return splitMeasurements(text)
    .map(part => (typeof part === "string" ? part : part[reading]))
    .join("")
}

describe("splitMeasurements", () => {
  it.each([
    [formatTemperature(22), "22°C (72°F)", "72°F (22°C)"],
    [formatRainfall(10), "10 mm (0.4 inches)", "0.4 inches (10 mm)"],
    [formatDistanceKm(29)!, "29 km (18 miles)", "18 miles (29 km)"],
    [formatDistanceKm(0.5)!, "0.5 km (0.3 miles)", "0.3 miles (0.5 km)"],
    ["29 km (18 miles)", "29 km (18 miles)", "18 miles (29 km)"],
    [
      "About 13 miles (21.6 km) away.",
      "About 21.6 km (13 miles) away.",
      "About 13 miles (21.6 km) away."
    ],
    [
      "about 9–12 miles (15–20 km)",
      "about 15–20 km (9–12 miles)",
      "about 9–12 miles (15–20 km)"
    ],
    ["18 miles · 29 km", "29 km · 18 miles", "18 miles · 29 km"],
    [
      "a daily high of 22.5 °C and a low of 11 °C",
      "a daily high of 22.5 °C and a low of 11 °C",
      "a daily high of 73°F (22.5 °C) and a low of 52°F (11 °C)"
    ],
    [
      "a swing of 10 °C between day and night",
      "a swing of 10 °C between day and night",
      "a swing of 18°F (10 °C) between day and night"
    ],
    [
      "12 days a month with 1 mm of rain or more",
      "12 days a month with 1 mm of rain or more",
      "12 days a month with 0.04 inches (1 mm) of rain or more"
    ]
  ])("%s", (text, metric, imperial) => {
    expect(read(text, "metric")).toBe(metric)
    expect(read(text, "imperial")).toBe(imperial)
  })

  it.each([
    "Qatar 1812 km",
    "A 2.5-mile (4 km) oval",
    "Winds of 30 km/h",
    "200 laps of 2.5 miles",
    "A 12 mm lens"
  ])("leaves %s alone", text => {
    expect(splitMeasurements(text)).toEqual([text])
  })
})
