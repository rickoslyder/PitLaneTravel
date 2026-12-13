import { NextResponse } from "next/server"
import { AuthError, requireAdmin } from "@/lib/auth"
import {
  ALL_PUBLIC_CACHE_TAGS,
  revalidateAllPublicCaches,
  revalidatePublicPaths
} from "@/lib/public-cache"

function sanitizePaths(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (entry): entry is string =>
      typeof entry === "string" && entry.startsWith("/") && entry.length <= 200
  )
}

export async function POST(request: Request) {
  try {
    await requireAdmin()
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      )
    }
    console.error("Error authorising cache revalidation request:", error)
    return NextResponse.json(
      { error: "Failed to revalidate cache" },
      { status: 500 }
    )
  }

  let extraPaths: string[] = []
  try {
    const text = await request.text()
    if (text.trim()) {
      const parsed = JSON.parse(text) as { paths?: unknown }
      extraPaths = sanitizePaths(parsed.paths)
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  revalidateAllPublicCaches()
  if (extraPaths.length > 0) {
    revalidatePublicPaths(...extraPaths)
  }

  return NextResponse.json({
    revalidated: true,
    tags: ALL_PUBLIC_CACHE_TAGS,
    paths: extraPaths
  })
}
