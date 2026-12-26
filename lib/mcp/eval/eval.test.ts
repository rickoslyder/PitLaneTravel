import { describe, expect, it } from "vitest"
import { EVAL_QUESTIONS } from "@/lib/mcp/eval/questions"
import { callTool, findTool } from "@/lib/mcp/registry"
import { testContext } from "@/lib/mcp/testing"

describe("standard question set", () => {
  for (const item of EVAL_QUESTIONS) {
    it(item.question, async () => {
      for (const call of item.calls) {
        const tool = findTool(call.tool)
        expect(tool, call.tool).not.toBeNull()
        const result = await callTool(tool!, call.arguments, testContext())
        expect(result.isError ?? false).toBe(false)
        for (const fact of call.facts) {
          expect(result.content[0].text).toContain(fact)
        }
        const { provenance } = result.structuredContent as {
          provenance: { sources: unknown[]; checked_on: string }
        }
        expect(provenance.sources.length).toBeGreaterThan(0)
        expect(provenance.checked_on).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    })
  }

  it("uses each of the six tools", () => {
    const used = new Set(EVAL_QUESTIONS.flatMap(q => q.calls.map(c => c.tool)))
    expect(used.size).toBe(6)
  })
})
