import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "phillip-island-grand-prix-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Tom Reynolds",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Gardner_Straight_at_Phillip_Island_GP_Circuit_(16230483074).jpg",
    seriesScope: "agnostic",
    credit: "Photo: Tom Reynolds, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Gardner_Straight_at_Phillip_Island_GP_Circuit_(16230483074).jpg" target="_blank" rel="noopener noreferrer">Tom Reynolds</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Gardner_Straight_at_Phillip_Island_GP_Circuit_(16230483074).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Gardner Straight at Phillip Island Grand Prix Circuit on a sunny day, with the empty track and pit lane leading to the control tower and pit building."
  }
]

export default photos
