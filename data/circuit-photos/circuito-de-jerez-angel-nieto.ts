import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuito-de-jerez-angel-nieto",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "El Pantera",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg",
    seriesScope: ["motogp"],
    credit:
      "Photo: El Pantera, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg" target="_blank" rel="noopener noreferrer">El Pantera</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The main straight, a grandstand and the control tower at Circuito de Jerez under a cloudy sky."
  }
]

export default photos
