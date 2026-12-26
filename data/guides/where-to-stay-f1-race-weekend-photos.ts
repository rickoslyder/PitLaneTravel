/**
 * Photographs that show two of the kinds of base in the where-to-stay guide.
 * Each is a crop of a Wikimedia Commons file, hosted on this site. The public
 * credits page lists them too.
 *
 * Each photograph belongs to one place and is not used for any other circuit
 * or race.
 */

export type WhereToStayPhotoId =
  | "camping-at-silverstone"
  | "town-at-sachsenring"

export interface WhereToStayPhoto {
  id: WhereToStayPhotoId
  /** The largest file, and its size. */
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  /** What the photograph shows, with its year. */
  caption: string
  author: string
  licence: string
  licenceUrl: string
  /** The Wikimedia Commons file page. */
  commonsUrl: string
  /** When the licence was read on the file page. */
  checkedOn: string
}

const FOLDER = "/images/guides/where-to-stay-f1-race-weekend"

export const WHERE_TO_STAY_PHOTOS: Record<
  WhereToStayPhotoId,
  WhereToStayPhoto
> = {
  "camping-at-silverstone": {
    id: "camping-at-silverstone",
    src: `${FOLDER}/silverstone-litchlake-camping-2015-1200.webp`,
    srcSet: `${FOLDER}/silverstone-litchlake-camping-2015-800.webp 800w, ${FOLDER}/silverstone-litchlake-camping-2015-1200.webp 1200w`,
    width: 1200,
    height: 675,
    alt: "Tents, caravans and cars packed across a field with food stalls and marquees, at a camping ground beside Silverstone circuit",
    caption:
      "Camping at Litchlake Farm, beside the Silverstone circuit, in July 2015.",
    author: "Ian S",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Litchlake_Farm_Camping_Grounds_at_Silverstone_-_geograph.org.uk_-_4611847.jpg",
    checkedOn: "2026-12-15"
  },
  "town-at-sachsenring": {
    id: "town-at-sachsenring",
    src: `${FOLDER}/sachsenring-hohenstein-ernstthal-neumarkt-2016-1600.webp`,
    srcSet: `${FOLDER}/sachsenring-hohenstein-ernstthal-neumarkt-2016-800.webp 800w, ${FOLDER}/sachsenring-hohenstein-ernstthal-neumarkt-2016-1600.webp 1600w`,
    width: 1600,
    height: 900,
    alt: "A small-town square with tall townhouses, bare trees, benches and a church, at Hohenstein-Ernstthal in Saxony",
    caption:
      "The Neumarkt at Hohenstein-Ernstthal, the Sachsenring's town, in February 2016.",
    author: "Dguendel",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Hohenstein-Ernstthal,_der_Neumarkt.jpg",
    checkedOn: "2026-12-15"
  }
}
