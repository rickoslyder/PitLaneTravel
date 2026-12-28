import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "pertamina-mandalika-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Box Repsol",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Box Repsol, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg" target="_blank" rel="noopener noreferrer">Box Repsol</a>, via <a href="https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  }
]

export default photos
