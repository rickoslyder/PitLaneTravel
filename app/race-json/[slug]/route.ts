import { NextResponse } from "next/server"
import { buildRaceTwin } from "@/lib/agent/race-twin"
import { loadRaceCompanion } from "@/lib/companion/race-companion"
import { raceCompanionInputForRace } from "@/lib/companion/race-companion-input"
import { loadRaceRecordBySlug } from "@/lib/race-page-lookup"
import { isSlugForm } from "@/lib/slug-form"

export const revalidate = 3600

function jsonError(status: number, message: string): NextResponse {
  return new NextResponse(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" }
  })
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
): Promise<NextResponse> {
  const { slug } = await params
  if (!isSlugForm(slug)) {
    return jsonError(404, "Race not found")
  }

  try {
    const data = await loadRaceRecordBySlug(slug)
    if (!data?.race.circuit || !data.race.slug) {
      return jsonError(404, "Race not found")
    }

    const now = new Date()
    const companion = await loadRaceCompanion(
      raceCompanionInputForRace(data.race, { now })
    )
    const body = buildRaceTwin({
      race: { ...data.race, slug: data.race.slug, circuit: data.race.circuit },
      companion,
      now
    })

    return new NextResponse(JSON.stringify(body), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        Link: `</races/${data.race.slug}>; rel="alternate"; type="text/html"`
      }
    })
  } catch (error) {
    console.error("[race-json] race twin read failed", error)
    return jsonError(500, "Failed to load race")
  }
}
