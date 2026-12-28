import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "motorland-aragon",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Willtron",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg",
    seriesScope: ["motogp"],
    credit:
      "Photo: Willtron, CC BY-SA 3.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg" target="_blank" rel="noopener noreferrer">Willtron</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    alt: "The main straight at MotorLand Aragón seen from the pit wall, with the start gantry and grandstands ahead."
  }
]

export default photos
