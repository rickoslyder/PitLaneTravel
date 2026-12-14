export function isAnalyticsExcludedPathname(
  pathname: string | null | undefined
): boolean {
  if (!pathname) return false
  const pathOnly = pathname.split(/[?#]/, 1)[0] ?? ""
  return pathOnly === "/n" || pathOnly.startsWith("/n/")
}

export function isCurrentBrowserAnalyticsExcluded(): boolean {
  if (typeof window === "undefined") return false
  return isAnalyticsExcludedPathname(window.location?.pathname)
}
