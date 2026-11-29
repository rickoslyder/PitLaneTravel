/**
 * Site photographs outside the race cards, hosted on this site.
 * Each credit is the photographer, the licence, and the file page.
 */

export type SitePhotoUse = {
  href: string
  name: string
}

export type SitePhoto = {
  src: string
  alt: string
  author: string
  licence: string
  licenceUrl: string
  commonsUrl: string
  usedOn: readonly SitePhotoUse[]
}

/** Home page hero. The AVIF and WebP sizes are cut from the same file. */
export const HOME_HERO_PHOTO: SitePhoto = {
  src: "/images/home-hero.jpg",
  alt: "Crowds in the grandstands watching Formula 1 cars at the Circuit of the Americas during the 2012 United States Grand Prix",
  author: "Seefrank",
  licence: "CC BY-SA 3.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:F1-usgp-2012-crowds-austin-texas.jpg",
  usedOn: [{ href: "/", name: "the home page" }]
}

export const SITE_PHOTOS: readonly SitePhoto[] = [HOME_HERO_PHOTO]
