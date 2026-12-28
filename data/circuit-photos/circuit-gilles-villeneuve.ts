import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Jean Gagnon",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Station_Jean-Drapeau_05.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Jean Gagnon, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Station_Jean-Drapeau_05.jpg" target="_blank" rel="noopener noreferrer">Jean Gagnon</a>, via <a href="https://commons.wikimedia.org/wiki/File:Station_Jean-Drapeau_05.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Hayden Soloviev",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Hayden Soloviev, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg" target="_blank" rel="noopener noreferrer">Hayden Soloviev</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  },
  {
    circuitSlug: "circuit-gilles-villeneuve",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Tsunami330",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_NAPA_200.JPG",
    seriesScope: ["nascar"],
    credit: "Photo: Tsunami330, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_NAPA_200.JPG" target="_blank" rel="noopener noreferrer">Tsunami330</a>, via <a href="https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_NAPA_200.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  }
]

export default photos
