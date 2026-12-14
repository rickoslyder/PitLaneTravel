import { NextRequest, NextResponse } from "next/server"
import { UNSUBSCRIBE_PAGE_PATH_PREFIX } from "@/lib/newsletter/list-unsubscribe"
import {
  extractClientIp,
  unsubscribeByToken
} from "@/lib/newsletter/unsubscribe"

export const dynamic = "force-dynamic"

const MAX_ONE_CLICK_BODY_BYTES = 4096

const RESPONSE_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer"
} as const

function emptyResponse(status: number): NextResponse {
  return new NextResponse(null, {
    status,
    headers: RESPONSE_HEADERS
  })
}

async function hasOneClickUnsubscribeBody(
  request: NextRequest
): Promise<boolean> {
  const declaredLength = request.headers.get("content-length")
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength)
    if (
      !Number.isFinite(parsedLength) ||
      parsedLength < 0 ||
      parsedLength > MAX_ONE_CLICK_BODY_BYTES
    ) {
      return false
    }
  }

  const contentType =
    request.headers
      .get("content-type")
      ?.split(";", 1)[0]
      ?.trim()
      .toLowerCase() ?? ""

  if (contentType === "multipart/form-data") {
    try {
      const formData = await request.formData()
      return formData.get("List-Unsubscribe") === "One-Click"
    } catch {
      return false
    }
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return false
  }

  if (
    rawBody.length === 0 ||
    Buffer.byteLength(rawBody, "utf8") > MAX_ONE_CLICK_BODY_BYTES
  ) {
    return false
  }

  const params = new URLSearchParams(rawBody.trim())
  return params.get("List-Unsubscribe") === "One-Click"
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const destination = new URL(
    `${UNSUBSCRIBE_PAGE_PATH_PREFIX}/${encodeURIComponent(token)}`,
    request.url
  )

  return NextResponse.redirect(destination, {
    status: 302,
    headers: RESPONSE_HEADERS
  })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  if (!(await hasOneClickUnsubscribeBody(request))) {
    return emptyResponse(400)
  }

  const { token } = await params

  try {
    await unsubscribeByToken(token, {
      channel: "one_click",
      ip: extractClientIp(request.headers),
      userAgent: request.headers.get("user-agent")
    })
    return emptyResponse(200)
  } catch (error) {
    console.error("[newsletter/unsubscribe] One-click POST failed:", error)
    return emptyResponse(500)
  }
}
