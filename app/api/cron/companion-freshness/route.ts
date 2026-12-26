import { NextResponse } from "next/server"
import { verifyCronRequest } from "@/lib/cron"
import {
  buildFreshnessLogEntry,
  runFreshnessChecks
} from "@/lib/companion/freshness-checks"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET(req: Request) {
  const denied = verifyCronRequest(req)
  if (denied) return denied

  try {
    const report = await runFreshnessChecks({ now: new Date() })
    // Quiet routine log: one structured line; no email, messages or notifications.
    console.info(JSON.stringify(buildFreshnessLogEntry(report)))
    return NextResponse.json(report, { status: 200 })
  } catch (error) {
    console.error("Companion freshness check failed:", error)
    return NextResponse.json(
      { success: false, error: "Failed to run companion freshness checks" },
      { status: 500 }
    )
  }
}
