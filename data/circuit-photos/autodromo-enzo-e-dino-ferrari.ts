import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "autodromo-enzo-e-dino-ferrari",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Marcin Pultyn",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg",
    seriesScope: ["wec"],
    credit:
      "Photo: Marcin Pultyn, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg" target="_blank" rel="noopener noreferrer">Marcin Pultyn</a>, via <a href="https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  }
]

export default photos
