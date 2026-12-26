import type { McpTool, McpToolContext } from "@/lib/mcp/context"
import {
  failure,
  toCallToolResult,
  type CallToolResult
} from "@/lib/mcp/results"
import { toJsonSchema } from "@/lib/mcp/json-schema"
import { compareGrandstandsTool } from "@/lib/mcp/tools/compare-grandstands"
import { findRacesTool } from "@/lib/mcp/tools/find-races"
import { getPackingListTool } from "@/lib/mcp/tools/get-packing-list"
import { getPracticalitiesTool } from "@/lib/mcp/tools/get-practicalities"
import { getRaceTool } from "@/lib/mcp/tools/get-race"
import { getWeatherOutlookTool } from "@/lib/mcp/tools/get-weather-outlook"

export const MCP_TOOLS: readonly McpTool[] = [
  findRacesTool,
  getRaceTool,
  getPracticalitiesTool,
  getPackingListTool,
  compareGrandstandsTool,
  getWeatherOutlookTool
]

/** The longest a tool may wait on a live feed before it gives up. */
export const TOOL_TIMEOUT_MS = 10_000

export function listTools() {
  return MCP_TOOLS.map(tool => ({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: toJsonSchema(tool.inputSchema),
    annotations: {
      title: tool.title,
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }))
}

export function findTool(name: string): McpTool | null {
  return MCP_TOOLS.find(tool => tool.name === name) ?? null
}

/** Validates the arguments, runs the tool and never lets an error escape. */
export async function callTool(
  tool: McpTool,
  rawArguments: unknown,
  context: McpToolContext
): Promise<CallToolResult> {
  const parsed = tool.inputSchema.safeParse(rawArguments ?? {})
  if (!parsed.success) {
    const problems = parsed.error.issues
      .slice(0, 5)
      .map(issue => `${issue.path.join(".") || "arguments"}: ${issue.message}`)
      .join("; ")
    return toCallToolResult(
      failure(
        "McpInvalidInputError",
        `Invalid arguments for ${tool.name}. ${problems}`,
        `Fields: ${Object.keys(tool.inputSchema.shape).join(", ")}. Example: ${JSON.stringify(tool.example.arguments)}`
      )
    )
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const outcome = await Promise.race([
      tool.run(parsed.data, context),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("tool timed out")),
          TOOL_TIMEOUT_MS
        )
      })
    ])
    return toCallToolResult(outcome)
  } catch (error) {
    console.error(`[mcp] ${tool.name} failed`, error)
    return toCallToolResult(
      failure(
        "McpUnavailableError",
        "We could not read this travel information right now.",
        "Try again in a minute, or use the race page on pitlanetravel.com."
      )
    )
  } finally {
    clearTimeout(timer)
  }
}
