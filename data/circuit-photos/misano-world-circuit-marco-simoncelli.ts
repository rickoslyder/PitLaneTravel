import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "misano-world-circuit-marco-simoncelli",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Enrico Siboni",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: Enrico Siboni, CC BY-SA 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg" target="_blank" rel="noopener noreferrer">Enrico Siboni</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "A wide view across Misano World Circuit, with the track, floodlight masts and hills in the distance."
  }
]

export default photos
