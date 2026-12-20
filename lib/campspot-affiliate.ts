export const CAMSPOT_AWIN_MERCHANT_ID = "22326"
export const CAMSPOT_AWIN_PUBLISHER_ID = "1809002"

export const CAMSPOT_PARTNER_NAME = "Campspot"
export const CAMSPOT_AFFILIATE_REL = "sponsored nofollow noopener noreferrer"

export const CAMSPOT_AWIN_DEFAULT_URL = `https://www.awin1.com/cread.php?awinmid=${CAMSPOT_AWIN_MERCHANT_ID}&awinaffid=${CAMSPOT_AWIN_PUBLISHER_ID}`

const CAMSPOT_HOST = "campspot.com"

/** A destination is eligible for a deep link only on campspot.com or a subdomain. */
export function isCampspotDestination(destination: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(destination)
  } catch {
    return false
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return false
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "")
  return host === CAMSPOT_HOST || host.endsWith(`.${CAMSPOT_HOST}`)
}

/**
 * The tracked Campspot link: the default tracking link, or the deep-link form
 * when given a verified campspot.com destination. Any other destination falls
 * back to the default link.
 */
export function buildCampspotAffiliateUrl(destination?: string): string {
  const target = destination?.trim()
  if (!target || !isCampspotDestination(target)) {
    return CAMSPOT_AWIN_DEFAULT_URL
  }
  return `${CAMSPOT_AWIN_DEFAULT_URL}&ued=${encodeURIComponent(target)}`
}

/** Street courses have no on-site camping, so nearby-campsite search is skipped. */
export function nascarShowsCampspot(weekend: {
  venue: { circuitType: string }
}): boolean {
  return weekend.venue.circuitType !== "street"
}
