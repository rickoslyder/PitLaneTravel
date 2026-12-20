import { describe, expect, it } from "vitest"
import {
  scanForLeaks,
  scanHouseStyle,
  scanNewsletter,
  type LeakScanFields
} from "./leak-scan"

// Forbidden samples are assembled at runtime from fragments so the source never
// holds a literal the hygiene scan would flag.
const internalName = "Gr" + "awk"
const factCheckId = "XY" + "12"
const uuid = "3f2ab1c0-" + "9d4e-4f7a-8b6c-" + "1a2b3c4d5e6f"
const draftNote = ".notes" + ".md"
const backupFile = ".bak" + "-2027"
const workspacePath = "/works" + "pace"
const tmpPath = "/tmp" + "/opencode"

const categories = [
  { name: "internal name", sample: internalName, label: /Grawk/ },
  { name: "fact-check id", sample: factCheckId, label: /fact-check id/ },
  { name: "audit or agent id", sample: uuid, label: /UUID/ },
  { name: "draft note file", sample: draftNote, label: /draft note file/ },
  { name: "backup file", sample: backupFile, label: /backup file/ },
  { name: "workspace path", sample: workspacePath, label: /workspace/ },
  { name: "internal host path", sample: tmpPath, label: /internal host path/ }
]

const fields = [
  "subject",
  "preheader",
  "html",
  "text",
  "altText",
  "linkUrls"
] as const

describe("newsletter leak scan", () => {
  it("flags every forbidden category in every field", () => {
    for (const field of fields) {
      for (const category of categories) {
        const findings = scanForLeaks({
          [field]: `context ${category.sample} tail`
        } as LeakScanFields)
        expect(
          findings.some(f => f.field === field && category.label.test(f.label)),
          `${category.name} in ${field}`
        ).toBe(true)
      }
    }
  })

  it("reports the field and label with a short excerpt, not the whole body", () => {
    const longBody = "x".repeat(500)
    const findings = scanForLeaks({
      text: `Opening paragraph. Reviewed by ${internalName}. ${longBody}`
    })
    expect(findings).toHaveLength(1)
    expect(findings[0].field).toBe("text")
    expect(findings[0].label).toMatch(/Grawk/)
    expect(findings[0].excerpt.length).toBeLessThanOrEqual(160)
    expect(findings[0].excerpt).toContain(internalName)
  })

  it("passes clean newsletter content", () => {
    const findings = scanNewsletter({
      subject: "Belgian Grand Prix 2027 tickets on sale",
      preheader: "General sale opened today",
      html: "<p>Tickets for the race are available now.</p>",
      text: "Tickets are available now.",
      altText: "Spa corner one",
      linkUrls: [
        "https://www.pitlanetravel.com/races/belgian-grand-prix-2027-f1-2027"
      ]
    })
    expect(findings).toEqual([])
  })

  it("does not flag random newsletter tokens as fact-check ids", () => {
    const token = "a".repeat(39) + "SL44"
    const findings = scanNewsletter({
      html: `<a href="https://www.pitlanetravel.com/n/unsubscribe/${token}">Unsubscribe</a>`,
      text: `Unsubscribe: https://www.pitlanetravel.com/n/u/${token}`
    })
    expect(findings).toEqual([])
  })

  it("does not flag normal race, circuit and date labels", () => {
    const labels = [
      "Circuit de Spa-Francorchamps",
      "TotalEnergies 6 Hours of Spa-Francorchamps 2027",
      "Grand Prix of Qatar 2027"
    ]
    for (const label of labels) {
      expect(scanForLeaks({ text: label }), label).toEqual([])
    }
  })
})

describe("house-style date checks", () => {
  it("passes US month-first dates", () => {
    expect(scanHouseStyle({ text: "December 9, 2027" })).toEqual([])
    expect(scanHouseStyle({ text: "December 9–12, 2027" })).toEqual([])
    expect(scanHouseStyle({ text: "Dec 9" })).toEqual([])
  })

  it("flags day-first month-name dates", () => {
    const findings = scanHouseStyle({
      subject: "Race moved to 9 December 2027"
    })
    expect(findings.some(f => f.label === "date format")).toBe(true)
    expect(findings[0].field).toBe("subject")
  })

  it("flags ambiguous numeric dates", () => {
    const findings = scanHouseStyle({ html: "On sale from 09/12/2027" })
    expect(findings.some(f => f.label === "date format")).toBe(true)
  })
})

describe("house-style distance checks", () => {
  it("passes spelled-out miles and km paired with miles", () => {
    expect(scanHouseStyle({ text: "18 miles" })).toEqual([])
    expect(scanHouseStyle({ text: "29 km (18 miles)" })).toEqual([])
    expect(scanHouseStyle({ text: "about 29 km (18 miles)" })).toEqual([])
  })

  it("flags the mi unit", () => {
    const findings = scanHouseStyle({ text: "Shuttle runs every 18 mi" })
    expect(findings.some(f => f.label === "distance format")).toBe(true)
  })

  it("flags bare km with no miles alongside", () => {
    const findings = scanHouseStyle({ text: "The circuit is 7 km long" })
    expect(findings.some(f => f.label === "distance format")).toBe(true)
  })

  it("does not flag km/h speeds or race names like Qatar 1812km", () => {
    expect(scanHouseStyle({ text: "Average speed 120 km/h" })).toEqual([])
    expect(scanHouseStyle({ text: "Qatar 1812km 2027 returns" })).toEqual([])
  })

  it("flags a bare km even when another distance on the line is paired", () => {
    const findings = scanHouseStyle({
      html: "<p>The hotel is 29 km (18 miles) away.</p><p>The airport is 70 km away.</p>"
    })
    expect(findings.some(f => f.label === "distance format")).toBe(true)
  })

  it("passes several paired distances on one line", () => {
    expect(
      scanHouseStyle({ text: "29 km (18 miles) and 12 km (7 miles)" })
    ).toEqual([])
  })
})
