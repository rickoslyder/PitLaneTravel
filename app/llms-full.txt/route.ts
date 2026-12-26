import { NextResponse } from "next/server"
import { buildLlmsFullTxt } from "@/lib/agent/llms"
import { loadLlmsFullRaces, loadUpcomingRaces } from "@/lib/agent/llms-data"

export const revalidate = 3600

export async function GET(): Promise<NextResponse> {
  const now = new Date()
  const races = await loadUpcomingRaces(now)
  const entries = await loadLlmsFullRaces(races, now)
  const text = buildLlmsFullTxt({ entries, now })
  return new NextResponse(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      Link: '</llms.txt>; rel="alternate"; type="text/plain"'
    }
  })
}
