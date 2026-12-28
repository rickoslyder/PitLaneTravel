import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "fuji-speedway",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "MATSUOKA Kohei",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg",
    seriesScope: ["wec"],
    credit: "Photo: MATSUOKA Kohei, CC BY 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg" target="_blank" rel="noopener noreferrer">MATSUOKA Kohei</a>, <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    alt: "Snow-capped Mount Fuji rising behind the main grandstand and pit lane at Fuji Speedway, with a tall scoreboard tower to the left and fans along the catch fence.",
    caption: "Mount Fuji over the main grandstand at Fuji Speedway, May 2007."
  }
]

export default photos
