import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "brands-hatch",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Matt Buck",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg",
    seriesScope: ["formula-e"],
    credit: "Photo: Matt Buck, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg" target="_blank" rel="noopener noreferrer">Matt Buck</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "Sheene Curve at Brands Hatch seen from the grandstand, the track sweeping between grass banks and trees while spectators watch from the hillside."
  }
]

export default photos
