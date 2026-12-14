import { NextResponse } from "next/server"
import { verifyCronRequest } from "@/lib/cron"
import { resumeDueCanaryIssuesJob } from "@/lib/newsletter/run-weekly-issue-db"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

// Vercel Cron invokes routes with GET; keep POST for manual/authenticated triggers.
export async function GET(req: Request) {
  return handleNewsletterResume(req)
}

export async function POST(req: Request) {
  return handleNewsletterResume(req)
}

async function handleNewsletterResume(req: Request) {
  const denied = verifyCronRequest(req)
  if (denied) return denied

  try {
    const result = await resumeDueCanaryIssuesJob()
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error("Failed to resume newsletter canary issues:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
