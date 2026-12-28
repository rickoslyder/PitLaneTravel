import { NextRequest, NextResponse } from "next/server"
import { describe, expect, it } from "vitest"
import { withCountryCookie } from "@/lib/units/country-cookie"

function visit(
  headers: Record<string, string>,
  response = NextResponse.next()
) {
  const request = new NextRequest("https://example.test/races", {
    headers: { accept: "text/html", ...headers }
  })
  return withCountryCookie(request, response).headers.get("set-cookie")
}

describe("withCountryCookie", () => {
  it("notes the country from the platform header", () => {
    expect(visit({ "x-vercel-ip-country": "US" })).toBe(
      "plt_country=US; Path=/; SameSite=Lax"
    )
  })

  it("replaces a country that has changed", () => {
    expect(
      visit({ "x-vercel-ip-country": "GB", cookie: "plt_country=US" })
    ).toContain("plt_country=GB")
  })

  it.each([
    ["the header is absent", {}],
    ["the cookie already says so", { cookie: "plt_country=US" }],
    ["the request is not for a page", { accept: "application/json" }],
    ["the header is not a country code", { "x-vercel-ip-country": "US;x=1" }]
  ])("sets nothing when %s", (_name, headers) => {
    const base: Record<string, string> =
      _name === "the header is absent" ? {} : { "x-vercel-ip-country": "US" }
    expect(visit({ ...base, ...headers })).toBeNull()
  })

  it("leaves a redirect alone", () => {
    const redirect = NextResponse.redirect("https://example.test/login")
    expect(visit({ "x-vercel-ip-country": "US" }, redirect)).toBeNull()
  })
})
