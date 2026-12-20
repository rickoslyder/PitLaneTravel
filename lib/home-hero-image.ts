/**
 * The home hero artwork in the sizes it is served at. The picture markup and
 * the preload links in <head> read the same values, so they cannot drift.
 */
function srcSet(widths: readonly number[], type: "avif" | "webp"): string {
  return widths
    .map(width => `/images/home-hero-${width}.${type} ${width}w`)
    .join(", ")
}

const MOBILE_WIDTHS = [640, 960, 1200] as const
const DESKTOP_WIDTHS = [1600, 2400] as const

export const HOME_HERO_MOBILE_MEDIA = "(max-width: 639px)"
export const HOME_HERO_DESKTOP_MEDIA = "(min-width: 640px)"

export const HOME_HERO_SOURCES = {
  mobileAvif: srcSet(MOBILE_WIDTHS, "avif"),
  mobileWebp: srcSet(MOBILE_WIDTHS, "webp"),
  desktopAvif: srcSet(DESKTOP_WIDTHS, "avif"),
  desktopWebp: srcSet(DESKTOP_WIDTHS, "webp")
} as const

export const HOME_HERO_PRELOADS = [
  {
    media: HOME_HERO_MOBILE_MEDIA,
    // Only browsers without imagesrcset read href. React also needs it to
    // lift the link into <head>.
    href: "/images/home-hero-960.avif",
    imageSrcSet: HOME_HERO_SOURCES.mobileAvif
  },
  {
    media: HOME_HERO_DESKTOP_MEDIA,
    href: "/images/home-hero-1600.avif",
    imageSrcSet: HOME_HERO_SOURCES.desktopAvif
  }
] as const

export const HOME_HERO_SRC = "/images/home-hero.jpg"
export const HOME_HERO_ALT =
  "Fans in red shirts cheering from a grandstand as a race car runs down the front straight under a bright sky"
