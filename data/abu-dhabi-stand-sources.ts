/**
 * Where the Yas Marina stand facts come from. The organiser's 2026 ticket pages
 * now redirect to its home page, so they are cited as archived captures.
 */

export type StandSource = { name: string; url: string }

const ARCHIVE = "https://web.archive.org/web"
const TICKETS = "https://www.abudhabigp.com/en/formula1/tickets-2026"

export const ABU_DHABI_LISTING_NOV_25: StandSource = {
  name: "Official Abu Dhabi GP ticket listing (archived Nov 25, 2026)",
  url: `${ARCHIVE}/20261125094218/${TICKETS}`
}

export const ABU_DHABI_LISTING_OCT_29: StandSource = {
  name: "Official Abu Dhabi GP ticket listing (archived Oct 29, 2026)",
  url: `${ARCHIVE}/20261029190635/${TICKETS}`
}

export const ABU_DHABI_HILL_PAGE_DEC_2: StandSource = {
  name: "Official Abu Dhabi Hill ticket page (archived Dec 2, 2026)",
  url: `${ARCHIVE}/20261202125413/${TICKETS}/abudhabi-hill-4day`
}

export const ABU_DHABI_F1_EXPERIENCES: StandSource = {
  name: "F1 Experiences (screens and seating)",
  url: "https://f1experiences.com/blog/where-to-watch-the-action-at-the-abu-dhabi-gp"
}
