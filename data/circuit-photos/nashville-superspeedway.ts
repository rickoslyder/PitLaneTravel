import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "nashville-superspeedway",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Eddie Maloney",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:EM_NASHVILLE_SUPERSPEEDWAY_(3283565118).jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: Eddie Maloney, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:EM_NASHVILLE_SUPERSPEEDWAY_(3283565118).jpg" target="_blank" rel="noopener noreferrer">Eddie Maloney</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:EM_NASHVILLE_SUPERSPEEDWAY_(3283565118).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "The grandstand at Nashville Superspeedway, with its glass-fronted tower and rows of floodlight masts, seen across brown grass under an overcast sky.",
    caption: "The grandstand at Nashville Superspeedway, February 2009."
  }
]

export default photos
