import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuit-ricardo-tormo",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Elmundodelmotor",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg",
    seriesScope: ["motogp"],
    credit:
      "Photo: Elmundodelmotor, CC BY 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg" target="_blank" rel="noopener noreferrer">Elmundodelmotor</a>, <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    alt: "Fans fill a grandstand above the second corner at Circuit Ricardo Tormo, with more stands curving around the track behind."
  }
]

export default photos
