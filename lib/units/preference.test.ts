import { describe, expect, it } from "vitest"
import {
  CURRENCY_COOKIE,
  UNITS_COOKIE,
  UNIT_PREFERENCE_SCRIPT,
  defaultPreferenceFor,
  preferenceCookie,
  readCookie,
  resolvePreference
} from "@/lib/units/preference"

/** Runs the <head> script against a stand-in document. */
function scripted(cookie: string) {
  const attributes: Record<string, string> = {}
  const document = {
    cookie,
    documentElement: {
      setAttribute: (name: string, value: string) => {
        attributes[name] = value
      }
    }
  }
  new Function("document", UNIT_PREFERENCE_SCRIPT)(document)
  return {
    units: attributes["data-units"],
    currency: attributes["data-currency"]
  }
}

describe("country defaults", () => {
  it.each([
    ["US", "us", "USD"],
    ["GB", "uk", "GBP"],
    ["DE", "metric", "EUR"],
    ["JP", "metric", "EUR"],
    [null, "metric", "EUR"],
    ["", "metric", "EUR"]
  ])("%s reads %s and %s", (country, units, currency) => {
    expect(defaultPreferenceFor(country)).toEqual({ units, currency })
  })
})

describe("resolving a visitor's preference", () => {
  const cases: [string, string, string, string][] = [
    ["no cookies", "", "metric", "EUR"],
    ["country only", "plt_country=US", "us", "USD"],
    [
      "a manual choice over the country",
      "plt_country=US; plt_units=metric; plt_currency=GBP",
      "metric",
      "GBP"
    ],
    [
      "units chosen, currency automatic",
      "plt_country=GB; plt_units=us",
      "us",
      "GBP"
    ],
    ["a choice without a country", "plt_currency=USD", "metric", "USD"],
    [
      "junk values ignored",
      "plt_country=US; plt_units=imperial; plt_currency=ZZZ",
      "us",
      "USD"
    ],
    ["a prototype name as a country", "plt_country=toString", "metric", "EUR"]
  ]

  it.each(cases)("%s", (_name, cookies, units, currency) => {
    expect(scripted(cookies)).toEqual({ units, currency })
    if (!cookies.includes("toString")) {
      expect(resolvePreference(cookies)).toEqual({ units, currency })
    }
  })
})

describe("persisting a choice", () => {
  it("keeps it for a year and reads it back", () => {
    const stored = preferenceCookie(UNITS_COOKIE, "uk")
    expect(stored).toContain("Max-Age=31536000")
    expect(stored).toContain("Path=/")
    expect(readCookie(stored.split(";")[0], UNITS_COOKIE)).toBe("uk")
  })

  it("clears it to go back to automatic", () => {
    expect(preferenceCookie(CURRENCY_COOKIE, null)).toContain("Max-Age=0")
  })
})
