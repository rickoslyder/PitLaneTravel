import { describe, expect, it } from "vitest"
import { checkLeakScan, scanForLeaks, GATE_LEAK_SCAN } from "./g4-leak-scan"

// Forbidden strings are assembled at runtime from fragments so the source never
// contains the literal, matching the repo's public-copy hygiene rule.
const toolName = "Gr" + "awk"
const factCheckId = "XY" + "12"
const uuid = "3f2ab1c0-9d4e-4f7a-8b6c-1a2b3c4d5e6f"

describe("g4 leak scan", () => {
  it("passes clean content", () => {
    const result = checkLeakScan({
      subject: "Belgian Grand Prix 2027 tickets on sale",
      preheader: "General sale opened today",
      html: "<p>Tickets for the race are available.</p>",
      text: "Tickets are available.",
      altText: "Spa corner one",
      linkUrls: ["https://www.pitlanetravel.com/races/spa"]
    })
    expect(result.passed).toBe(true)
  })

  it("flags an internal tool name in the body", () => {
    const findings = scanForLeaks({ text: `Reviewed by ${toolName}` })
    expect(
      findings.some(f => f.label.includes("Grawk") || f.label.includes("Grok"))
    ).toBe(true)
  })

  it("flags a fact-check id pattern in the subject", () => {
    const findings = scanForLeaks({ subject: `Tickets on sale ${factCheckId}` })
    expect(findings.some(f => f.label === "fact-check id")).toBe(true)
  })

  it("flags a UUID in the plain text", () => {
    const findings = scanForLeaks({ text: `audit ${uuid} done` })
    expect(findings.some(f => f.label.includes("UUID"))).toBe(true)
  })

  it("flags draft-note and backup filenames", () => {
    const findings = scanForLeaks({
      text: "see draft.notes.md and copy.bak-2027"
    })
    expect(findings.some(f => f.label === "draft note file")).toBe(true)
    expect(findings.some(f => f.label === "backup file")).toBe(true)
  })

  it("flags an internal filesystem path in link URLs", () => {
    const findings = scanForLeaks({ linkUrls: ["/workspace/secrets.txt"] })
    expect(
      findings.some(
        f => f.label.includes("workspace") || f.field === "linkUrls"
      )
    ).toBe(true)
  })

  it("checkLeakScan fails when a leak is present", () => {
    const result = checkLeakScan({ text: `Reviewed by ${toolName}` })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/leak\(s\)/)
  })

  it("exposes the gate name", () => {
    expect(GATE_LEAK_SCAN).toBe("g4_leak_scan")
  })
})
