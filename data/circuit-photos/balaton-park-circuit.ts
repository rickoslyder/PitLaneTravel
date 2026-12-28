import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "balaton-park-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Laszlo Szilagyi",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Balaton_Park_Circuit_-_Pitlane.jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: Laszlo Szilagyi, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Balaton_Park_Circuit_-_Pitlane.jpg" target="_blank" rel="noopener noreferrer">Laszlo Szilagyi</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Balaton_Park_Circuit_-_Pitlane.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The pit lane at Balaton Park Circuit in low sun, with the glazed control tower above the pit garages and the sun flaring behind it."
  }
]

export default photos
