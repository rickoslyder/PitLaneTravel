/*
<ai_context>
Contains middleware for protecting routes, checking user authentication, and redirecting as needed.
</ai_context>
*/

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest
} from "next/server"
import { parseClerkAuthorizedParties } from "@/lib/clerk-authorized-parties"
import { clerkMiddlewareNetworklessOptions } from "@/lib/clerk-middleware-options"
import {
  clerkAuthFailureFallback,
  presentedClerkCredentials,
  shouldSkipClerkHandshake
} from "@/lib/clerk-public-document"
import { isBlockedPreviewCrawler } from "@/lib/preview-crawler-block"
import { withCountryCookie } from "@/lib/units/country-cookie"

// Routes that require an authenticated session. Server actions and route handlers
// still enforce their own authorization (see lib/auth.ts); this is defense-in-depth.
const isProtectedRoute = createRouteMatcher([
  "/admin(.*)",
  "/trips(.*)",
  "/bookings(.*)",
  "/budget(.*)"
])

// Direct process.env read so the middleware bundle keeps this variable.
// Undefined when unset or empty: do not pass authorizedParties at all.
const authorizedParties = parseClerkAuthorizedParties(
  process.env.CLERK_AUTHORIZED_PARTIES
)

function continueWithPathname(req: NextRequest) {
  const requestHeaders = new Headers(req.headers)
  requestHeaders.set("x-pathname", req.nextUrl.pathname)
  return NextResponse.next({
    request: { headers: requestHeaders }
  })
}

const clerk = clerkMiddleware(
  async (auth, req) => {
    if (isProtectedRoute(req)) {
      const { userId } = await auth()
      if (!userId) {
        const signIn = new URL("/login", req.url)
        signIn.searchParams.set("redirect_url", req.nextUrl.pathname)
        return NextResponse.redirect(signIn)
      }
    }

    return continueWithPathname(req)
  },
  {
    ...clerkMiddlewareNetworklessOptions(),
    ...(authorizedParties ? { authorizedParties } : {})
  }
)

function signedOutAfterClerkFailure(req: NextRequest) {
  const fallback = clerkAuthFailureFallback({
    pathname: req.nextUrl.pathname,
    isProtected: isProtectedRoute(req)
  })
  if (fallback.type === "redirect") {
    const signIn = new URL(fallback.pathname, req.url)
    signIn.searchParams.set("redirect_url", fallback.redirectUrl)
    return NextResponse.redirect(signIn)
  }
  return continueWithPathname(req)
}

const permanentMoves = new Map<string, string>([
  ["/circuits/portimao", "/circuits/autodromo-internacional-do-algarve"],
  ["/circuits/portimao/", "/circuits/autodromo-internacional-do-algarve"],
  [
    "/circuits/portimao/grandstands",
    "/circuits/autodromo-internacional-do-algarve"
  ],
  [
    "/circuits/portimao/grandstands/",
    "/circuits/autodromo-internacional-do-algarve"
  ],
  ["/circuits/sepang", "/circuits/petronas-sepang-international-circuit"],
  ["/circuits/sepang/", "/circuits/petronas-sepang-international-circuit"],
  [
    "/circuits/sepang/grandstands",
    "/circuits/petronas-sepang-international-circuit"
  ],
  [
    "/circuits/sepang/grandstands/",
    "/circuits/petronas-sepang-international-circuit"
  ],
  ["/hotels/transport", "/transport"],
  ["/hotels/transport/", "/transport"]
])

function route(req: NextRequest, event: NextFetchEvent) {
  // Next would otherwise 308 trailing slashes before a 301 in
  // next.config.mjs. Exact paths only, so /flights/confirmation is unchanged.
  const movedTo = permanentMoves.get(req.nextUrl.pathname)
  if (movedTo) {
    return NextResponse.redirect(new URL(movedTo, req.url), 301)
  }

  // After skipTrailingSlashRedirect, restore the usual slash hop here so a
  // catch-all in next.config cannot outrun the 301s above on Vercel.
  const { pathname } = req.nextUrl
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const dest = new URL(req.url)
    dest.pathname = pathname.replace(/\/+$/, "")
    return NextResponse.redirect(dest, 308)
  }

  if (
    shouldSkipClerkHandshake({
      method: req.method,
      pathname: req.nextUrl.pathname,
      cookie: req.headers.get("cookie"),
      nextAction: req.headers.get("next-action"),
      authorization: req.headers.get("authorization")
    })
  ) {
    return continueWithPathname(req)
  }

  const hasCredentials = presentedClerkCredentials(
    req.headers.get("cookie"),
    req.headers.get("authorization")
  )

  return Promise.resolve(clerk(req, event))
    .then(res => {
      if (hasCredentials && res && res.status >= 500) {
        return signedOutAfterClerkFailure(req)
      }
      return res
    })
    .catch(error => {
      if (hasCredentials) {
        return signedOutAfterClerkFailure(req)
      }
      throw error
    })
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (isBlockedPreviewCrawler(req.headers.get("user-agent"))) {
    return new NextResponse("Forbidden", { status: 403 })
  }
  const result = route(req, event)
  return result instanceof Promise
    ? result.then(res => withCountryCookie(req, res))
    : withCountryCookie(req, result)
}

// Keep the matcher pattern for static assets
export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/trips(.*)"
  ]
}
