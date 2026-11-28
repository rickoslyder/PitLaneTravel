import { describe, expect, it } from "vitest"
import {
  clerkAuthFailureFallback,
  hasClerkSessionCookie,
  presentedClerkCredentials,
  shouldSkipClerkHandshake
} from "./clerk-public-document"

describe("shouldSkipClerkHandshake", () => {
  it("skips an anonymous document load of a public page", () => {
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/",
        cookie: null,
        nextAction: null,
        authorization: null
      })
    ).toBe(true)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/races/australian-grand-prix-2027-f1-2027",
        cookie: "",
        nextAction: null,
        authorization: null
      })
    ).toBe(true)
  })

  it("keeps Clerk on signed-in, mutating, protected, and API requests", () => {
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/",
        cookie: "__session=abc",
        nextAction: null,
        authorization: null
      })
    ).toBe(false)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/races",
        cookie: "__client_uat=1710000000",
        nextAction: null,
        authorization: null
      })
    ).toBe(false)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/",
        cookie: "__client_uat=0",
        nextAction: null,
        authorization: null
      })
    ).toBe(true)
    expect(
      shouldSkipClerkHandshake({
        method: "POST",
        pathname: "/",
        cookie: null,
        nextAction: null,
        authorization: null
      })
    ).toBe(false)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/admin",
        cookie: null,
        nextAction: null,
        authorization: null
      })
    ).toBe(false)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/api/health",
        cookie: null,
        nextAction: null,
        authorization: null
      })
    ).toBe(false)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/",
        cookie: null,
        nextAction: "abc",
        authorization: null
      })
    ).toBe(false)
    expect(
      shouldSkipClerkHandshake({
        method: "GET",
        pathname: "/",
        cookie: null,
        nextAction: null,
        authorization: "Bearer token"
      })
    ).toBe(false)
  })

  it("treats a suffixed session cookie as signed in", () => {
    expect(hasClerkSessionCookie("__session_dev=token")).toBe(true)
    expect(hasClerkSessionCookie(null)).toBe(false)
  })
})

describe("presentedClerkCredentials", () => {
  it("is false when the request has no session cookie or Authorization", () => {
    expect(presentedClerkCredentials(null, null)).toBe(false)
    expect(presentedClerkCredentials("", "  ")).toBe(false)
    expect(presentedClerkCredentials("__client_uat=0", null)).toBe(false)
  })

  it("is true for a session cookie or any non-empty Authorization header", () => {
    expect(presentedClerkCredentials("__session=dummy.invalid.jwt", null)).toBe(
      true
    )
    expect(presentedClerkCredentials("__session_abcd=dummy", null)).toBe(true)
    expect(presentedClerkCredentials("__client_uat=1700000000", null)).toBe(
      true
    )
    expect(presentedClerkCredentials(null, "Bearer dummy.invalid.jwt")).toBe(
      true
    )
    expect(presentedClerkCredentials(null, "Bearer garbage")).toBe(true)
    expect(presentedClerkCredentials("", "Basic Zm9vOmJhcg==")).toBe(true)
  })
})

describe("clerkAuthFailureFallback", () => {
  it("redirects protected routes to login and continues on public and API paths", () => {
    expect(
      clerkAuthFailureFallback({ pathname: "/trips", isProtected: true })
    ).toEqual({
      type: "redirect",
      pathname: "/login",
      redirectUrl: "/trips"
    })
    expect(
      clerkAuthFailureFallback({
        pathname: "/admin/users",
        isProtected: true
      })
    ).toEqual({
      type: "redirect",
      pathname: "/login",
      redirectUrl: "/admin/users"
    })
    expect(
      clerkAuthFailureFallback({ pathname: "/", isProtected: false })
    ).toEqual({ type: "continue" })
    expect(
      clerkAuthFailureFallback({ pathname: "/races", isProtected: false })
    ).toEqual({ type: "continue" })
    expect(
      clerkAuthFailureFallback({
        pathname: "/api/flights/book",
        isProtected: false
      })
    ).toEqual({ type: "continue" })
  })
})
