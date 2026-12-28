import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "tokyo-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Morio",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Tokyo_Big_Sight_2024_Tokyo_e-Prix_noon_1.jpg",
    seriesScope: ["formula-e"],
    credit:
      "Photo: Morio, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Tokyo_Big_Sight_2024_Tokyo_e-Prix_noon_1.jpg" target="_blank" rel="noopener noreferrer">Morio</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Tokyo_Big_Sight_2024_Tokyo_e-Prix_noon_1.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The inverted-pyramid conference tower of Tokyo Big Sight, with visitors below during the 2024 Tokyo E-Prix."
  }
]

export default photos
