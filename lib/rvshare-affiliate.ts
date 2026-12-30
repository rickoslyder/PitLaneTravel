/**
 * RVshare rental links through CJ. The programme forbids driving traffic from
 * outside the United States, so these links are only ever rendered on the
 * client for a US visitor (see components/nascar/rv-rental.tsx). Nothing here
 * may be passed as a prop from the server: it would end up in the page HTML.
 */

export const RVSHARE_PARTNER_NAME = "RVshare"
export const RVSHARE_AFFILIATE_REL = "sponsored nofollow noopener noreferrer"

export const RVSHARE_CJ_PUBLISHER_ID = "101965125"
export const RVSHARE_CJ_LINK_ID = "15734916"
export const RVSHARE_CJ_CLICK_PATH = `/click-${RVSHARE_CJ_PUBLISHER_ID}-${RVSHARE_CJ_LINK_ID}`

const RVSHARE_CJ_CLICK_URL = `https://www.kqzyfj.com${RVSHARE_CJ_CLICK_PATH}`
const RVSHARE_RENTAL_PREFIX = "https://rvshare.com/rv-rental/"

const rental = (place: string) => `${RVSHARE_RENTAL_PREFIX}${place}`

/**
 * One RVshare location page per venue, keyed by venue slug. Each was opened and
 * confirmed to list rentals near the track on December 29, 2026; do not add a
 * page that has not been checked. Watkins Glen has no RVshare page, so it uses
 * Horseheads, a nearby town. The San Diego street course is left out on purpose.
 */
export const RVSHARE_DESTINATIONS: Readonly<Record<string, string>> = {
  "bristol-motor-speedway": rental("bristol/tn"),
  "charlotte-motor-speedway": rental("concord/nc"),
  "chicagoland-speedway": rental("joliet/il"),
  "circuit-of-the-americas": rental("austin/tx"),
  "darlington-raceway": rental("darlington/sc"),
  "daytona-international-speedway": rental("daytona-beach/fl"),
  "dover-motor-speedway": rental("dover/de"),
  "echopark-speedway": rental("hampton/ga"),
  "homestead-miami-speedway": rental("homestead/fl"),
  "indianapolis-motor-speedway": rental("speedway/in"),
  "iowa-speedway": rental("newton/ia"),
  "kansas-speedway": rental("kansas-city/ks"),
  "las-vegas-motor-speedway": rental("las-vegas/nv"),
  "martinsville-speedway": rental("ridgeway/va"),
  "michigan-international-speedway": rental("brooklyn/mi"),
  "nashville-superspeedway": rental("lebanon/tn"),
  "new-hampshire-motor-speedway": rental("loudon/nh"),
  "north-wilkesboro-speedway": rental("north-wilkesboro/nc"),
  "phoenix-raceway": rental("avondale/az"),
  "pocono-raceway": rental("pocono-pines/pa"),
  "richmond-raceway": rental("richmond/va"),
  "sonoma-raceway": rental("sonoma/ca"),
  "talladega-superspeedway": rental("talladega/al"),
  "texas-motor-speedway": rental("fort-worth/tx"),
  "watkins-glen-international": rental("horseheads/ny"),
  "world-wide-technology-raceway-gateway": rental("madison/il")
}

/** Only https://rvshare.com/rv-rental/ pages may be linked. */
export function isRvshareDestination(destination: string): boolean {
  if (!destination.startsWith(RVSHARE_RENTAL_PREFIX)) return false
  try {
    // Parsing resolves "..", which a prefix test alone would let through.
    const { pathname } = new URL(destination)
    return pathname.startsWith("/rv-rental/") && pathname !== "/rv-rental/"
  } catch {
    return false
  }
}

/** The tracked link for a rental page, or null when the page is not eligible. */
export function buildRvshareAffiliateUrl(destination: string): string | null {
  return isRvshareDestination(destination)
    ? `${RVSHARE_CJ_CLICK_URL}?url=${encodeURIComponent(destination)}`
    : null
}

/** The tracked rental link for a venue, or null when none is verified. */
export function rvshareUrlForVenue(venueSlug: string): string | null {
  return Object.hasOwn(RVSHARE_DESTINATIONS, venueSlug)
    ? buildRvshareAffiliateUrl(RVSHARE_DESTINATIONS[venueSlug])
    : null
}
