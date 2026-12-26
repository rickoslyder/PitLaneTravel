import { NextResponse } from "next/server"
import { buildLlmsTxt } from "@/lib/agent/llms"
import {
  loadLlmsCircuits,
  loadLlmsGuides,
  loadLlmsSubpages,
  loadUpcomingRaces
} from "@/lib/agent/llms-data"

export const revalidate = 3600

export async function GET(): Promise<NextResponse> {
  const now = new Date()
  const [races, circuits] = await Promise.all([
    loadUpcomingRaces(now),
    loadLlmsCircuits()
  ])
  const text = buildLlmsTxt({
    races,
    circuits,
    guides: loadLlmsGuides(),
    subpages: loadLlmsSubpages(),
    now
  })
  return new NextResponse(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      Link: '</llms-full.txt>; rel="alternate"; type="text/plain", </sitemap.xml>; rel="sitemap"; type="application/xml"'
    }
  })
}
