import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "tempelhof-airport-street-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Martin Kraft",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Tempelhof_Radarturm.jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: Martin Kraft, CC BY-SA 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Tempelhof_Radarturm.jpg" target="_blank" rel="noopener noreferrer">Martin Kraft</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Tempelhof_Radarturm.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The radar tower and terminal building of the former Tempelhof Airport in Berlin, seen across the open airfield."
  }
]

export default photos
