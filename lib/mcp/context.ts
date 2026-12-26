import type { z } from "zod"
import type { FxStore, WeatherStore } from "@/lib/companion/weather-fx"
import type { ToolOutcome } from "@/lib/mcp/results"

/** What a tool may use besides its arguments. Tests inject every reader. */
export type McpToolContext = {
  now: Date
  /** Defaults to the cached database reader of the companion layer. */
  weatherStore?: WeatherStore
  fxStore?: FxStore
  /**
   * The database id of a race page slug, which forecast rows are keyed by.
   * Without it a race inside the forecast window falls back to normals.
   */
  resolveRaceId?: (raceSlug: string) => Promise<string | null>
}

export type McpToolExample = {
  question: string
  arguments: Record<string, unknown>
}

export type McpTool = {
  name: string
  title: string
  description: string
  inputSchema: z.ZodObject<z.ZodRawShape>
  example: McpToolExample
  run: (args: unknown, context: McpToolContext) => Promise<ToolOutcome>
}

export function defineTool<S extends z.ZodObject<z.ZodRawShape>>(tool: {
  name: string
  title: string
  description: string
  inputSchema: S
  example: McpToolExample
  run: (args: z.infer<S>, context: McpToolContext) => Promise<ToolOutcome>
}): McpTool {
  return {
    ...tool,
    // The registry parses with `inputSchema` before calling `run`.
    run: (args, context) => tool.run(args as z.infer<S>, context)
  }
}
