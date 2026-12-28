import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "bugatti-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "duky.duke",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: duky.duke, CC BY-SA 2.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg" target="_blank" rel="noopener noreferrer">duky.duke</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "Aerial view of the Bugatti Circuit at Le Mans, with the track curving past gravel traps and the paddock."
  }
]

export default photos
