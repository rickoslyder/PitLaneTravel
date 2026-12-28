import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Quintin Soloviev",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Miami_International_Airport_in_2026.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Quintin Soloviev, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_view_of_Miami_International_Airport_in_2026.jpg" target="_blank" rel="noopener noreferrer">Quintin Soloviev</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aerial_view_of_Miami_International_Airport_in_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Bobak Ha'Eri",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg",
    seriesScope: "agnostic",
    credit:
      "Photo: Bobak Ha'Eri, CC BY 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg" target="_blank" rel="noopener noreferrer">Bobak Ha\'Eri</a>, <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    alt: "Hard Rock Stadium in Miami Gardens under its white canopy roof, seen across the paved apron outside, with palm trees and a cloudy sky.",
    caption:
      "Hard Rock Stadium, which the Miami International Autodrome runs around, in January 2026."
  },
  {
    circuitSlug: "miami-international-autodrome",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "CBP Photography",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg",
    seriesScope: "agnostic",
    credit: "Photo: CBP Photography, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg" target="_blank" rel="noopener noreferrer">CBP Photography</a>, via <a href="https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg"
  }
]

export default photos
