import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "autodromo-internazionale-del-mugello",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Anna.Massini",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Mugello_Circuit_-_ingresso.jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: Anna.Massini, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Mugello_Circuit_-_ingresso.jpg" target="_blank" rel="noopener noreferrer">Anna.Massini</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Mugello_Circuit_-_ingresso.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The wooden entrance arch of Mugello Circuit, with Italian tricolor paint on the road leading to the gate."
  }
]

export default photos
