import { NextResponse } from "next/server"
import { verifyCronRequest } from "@/lib/cron"
import { runWeeklyIssueJob } from "@/lib/newsletter/run-weekly-issue-db"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

// Vercel Cron invokes routes with GET; keep POST for manual/authenticated triggers.
export async function GET(req: Request) {
  return handleNewsletterWeekly(req)
}

export async function POST(req: Request) {
  return handleNewsletterWeekly(req)
}

async function handleNewsletterWeekly(req: Request) {
  const denied = verifyCronRequest(req)
  if (denied) return denied

  try {
    // The orchestrator is fail-closed: while sending is disabled (or the dry-run
    // counter has not reached zero) it only builds and stores dry runs and never
    // calls the email transport.
    const result = await runWeeklyIssueJob()
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error("Failed to run weekly newsletter issue:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
