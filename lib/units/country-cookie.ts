import type { NextRequest } from "next/server"
import { COUNTRY_COOKIE, readCookie } from "@/lib/units/preference"

/** Set by the hosting platform on every request it serves. */
const COUNTRY_HEADER = "x-vercel-ip-country"

/**
 * Notes the visitor's country in a session cookie on a page load, when it is
 * missing or has changed, so the script in <head> can pick units and currency.
 * The page itself is untouched and stays statically cached.
 */
export function withCountryCookie<T extends Response | void | null | undefined>(
  req: NextRequest,
  res: T
): T {
  const country = req.headers.get(COUNTRY_HEADER)
  if (
    !res ||
    req.method !== "GET" ||
    res.status >= 300 ||
    !country ||
    !/^[A-Z]{2}$/.test(country) ||
    !req.headers.get("accept")?.includes("text/html") ||
    readCookie(req.headers.get("cookie") ?? "", COUNTRY_COOKIE) === country
  ) {
    return res
  }
  res.headers.append(
    "set-cookie",
    `${COUNTRY_COOKIE}=${country}; Path=/; SameSite=Lax`
  )
  return res
}
