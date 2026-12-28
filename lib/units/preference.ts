/**
 * Which units and currency a visitor reads.
 *
 * Pages are statically generated, so the server HTML carries every form and
 * <html data-units data-currency> picks one. The attributes are set before
 * first paint from cookies: the visitor's own choice, else the default for the
 * country the request came from. With no attributes (no JavaScript, or a
 * crawler) the page reads as metric and euros.
 */

export const UNIT_SYSTEMS = ["metric", "uk", "us"] as const
export type UnitSystem = (typeof UNIT_SYSTEMS)[number]

export const DISPLAY_CURRENCIES = ["USD", "GBP", "EUR"] as const
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number]

/** Set by middleware from the hosting platform's country header. */
export const COUNTRY_COOKIE = "plt_country"
/** Set only when the visitor picks in the switcher. */
export const UNITS_COOKIE = "plt_units"
export const CURRENCY_COOKIE = "plt_currency"

export const PREFERENCE_EVENT = "plt:preference"

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

export type UnitPreference = {
  units: UnitSystem
  currency: DisplayCurrency
}

export const FALLBACK_PREFERENCE: UnitPreference = {
  units: "metric",
  currency: "EUR"
}

const COUNTRY_DEFAULTS: Record<string, UnitPreference> = {
  US: { units: "us", currency: "USD" },
  GB: { units: "uk", currency: "GBP" }
}

export function defaultPreferenceFor(
  country: string | null | undefined
): UnitPreference {
  return COUNTRY_DEFAULTS[country ?? ""] ?? FALLBACK_PREFERENCE
}

export function isUnitSystem(value: unknown): value is UnitSystem {
  return UNIT_SYSTEMS.includes(value as UnitSystem)
}

export function isDisplayCurrency(value: unknown): value is DisplayCurrency {
  return DISPLAY_CURRENCIES.includes(value as DisplayCurrency)
}

export function readCookie(cookies: string, name: string): string | null {
  for (const part of cookies.split(";")) {
    const [key, ...value] = part.trim().split("=")
    if (key === name) return value.join("=") || null
  }
  return null
}

/** A manual choice wins over the country default, each half on its own. */
export function resolvePreference(cookies: string): UnitPreference {
  const fallback = defaultPreferenceFor(readCookie(cookies, COUNTRY_COOKIE))
  const units = readCookie(cookies, UNITS_COOKIE)
  const currency = readCookie(cookies, CURRENCY_COOKIE)
  return {
    units: isUnitSystem(units) ? units : fallback.units,
    currency: isDisplayCurrency(currency) ? currency : fallback.currency
  }
}

/** The `document.cookie` value that stores a choice, or clears it for null. */
export function preferenceCookie(name: string, value: string | null): string {
  return value === null
    ? `${name}=; Path=/; Max-Age=0; SameSite=Lax`
    : `${name}=${value}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`
}

/** Writes or clears one choice, then repaints the page in it. */
export function savePreference(
  name: typeof UNITS_COOKIE | typeof CURRENCY_COOKIE,
  value: string | null
): void {
  document.cookie = preferenceCookie(name, value)
  const next = resolvePreference(document.cookie)
  document.documentElement.setAttribute("data-units", next.units)
  document.documentElement.setAttribute("data-currency", next.currency)
  window.dispatchEvent(new Event(PREFERENCE_EVENT))
}

/**
 * The script in <head> that sets the attributes before first paint. It mirrors
 * `resolvePreference`; a test runs both over the same cookies.
 */
export const UNIT_PREFERENCE_SCRIPT = `(function(){try{
var c=document.cookie.split(";"),j={};
for(var i=0;i<c.length;i++){var p=c[i].trim().split("=");if(!(p[0] in j))j[p[0]]=p.slice(1).join("=")}
var d=${JSON.stringify(COUNTRY_DEFAULTS)},f=${JSON.stringify(FALLBACK_PREFERENCE)};
var k=j["${COUNTRY_COOKIE}"],b=Object.prototype.hasOwnProperty.call(d,k)?d[k]:f;
var u=j["${UNITS_COOKIE}"],m=j["${CURRENCY_COOKIE}"],r=document.documentElement;
r.setAttribute("data-units",${JSON.stringify(UNIT_SYSTEMS)}.indexOf(u)>-1?u:b.units);
r.setAttribute("data-currency",${JSON.stringify(DISPLAY_CURRENCIES)}.indexOf(m)>-1?m:b.currency);
}catch(e){}})()`

const shown = (selectors: string[]) => `${selectors.join(",")}{display:inline}`
const hidden = (selectors: string[]) => `${selectors.join(",")}{display:none}`

/**
 * Inline in <head>, so no stylesheet that arrives late can show two forms at
 * once. `.u-c`/`.u-f` are temperature and rainfall, `.u-km`/`.u-mi` are
 * distances, `[data-cur]` is one currency's line. The switcher stays out of
 * sight until the script has run, since it needs JavaScript.
 */
export const UNIT_PREFERENCE_CSS = [
  hidden([".u-f", ".u-mi", ".u-cur"]),
  hidden(['html[data-units="us"] .u-c']),
  shown(['html[data-units="us"] .u-f']),
  hidden(['html[data-units="us"] .u-km', 'html[data-units="uk"] .u-km']),
  shown(['html[data-units="us"] .u-mi', 'html[data-units="uk"] .u-mi']),
  shown([
    `html:not([data-currency]) .u-cur[data-cur="${FALLBACK_PREFERENCE.currency}"]`,
    ...DISPLAY_CURRENCIES.map(
      code => `html[data-currency="${code}"] .u-cur[data-cur="${code}"]`
    )
  ]),
  // The visitor's own currency leads the list of rates.
  `${DISPLAY_CURRENCIES.map(
    code => `html[data-currency="${code}"] .rc-rates li[data-base="${code}"]`
  ).join(",")}{order:-1}`,
  // A United States reader sees the advice for travellers from the US first.
  'html[data-units="us"] .rc-origins li[data-origin="US"]{order:-1}',
  "html:not([data-units]) [data-unit-switcher]{display:none}"
].join("")
