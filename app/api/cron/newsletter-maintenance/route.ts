import { NextResponse } from "next/server"
import { verifyCronRequest } from "@/lib/cron"
import { runNewsletterMaintenance } from "@/lib/newsletter/maintenance"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

// Vercel Cron invokes routes with GET; keep POST for manual/authenticated triggers.
export async function GET(req: Request) {
  return handleNewsletterMaintenance(req)
}

export async function POST(req: Request) {
  return handleNewsletterMaintenance(req)
}

async function handleNewsletterMaintenance(req: Request) {
  const denied = verifyCronRequest(req)
  if (denied) return denied

  try {
    const result = await runNewsletterMaintenance()
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error("Failed to run newsletter maintenance:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
