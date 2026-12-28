import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Aleksandr Zykov",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Heydar_Aliyev_International_Airport,_Baku_(38828861384).jpg",
    seriesScope: "agnostic",
    credit: "Photo: Aleksandr Zykov, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Heydar_Aliyev_International_Airport,_Baku_(38828861384).jpg" target="_blank" rel="noopener noreferrer">Aleksandr Zykov</a>, via <a href="https://commons.wikimedia.org/wiki/File:Heydar_Aliyev_International_Airport,_Baku_(38828861384).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "OpenStreetMap contributors",
    sourcePageUrl: "https://www.openstreetmap.org/relation/11266687",
    seriesScope: "agnostic",
    credit:
      "Track layout: drawn from OpenStreetMap data, © OpenStreetMap contributors, ODbL",
    creditHtml:
      'Track layout: drawn from <a href="https://www.openstreetmap.org/relation/11266687" target="_blank" rel="noopener noreferrer">OpenStreetMap data</a>, © OpenStreetMap contributors, <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="license noopener noreferrer">ODbL</a>',
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    licenceCheckedOn: "2026-12-18",
    alt: "Line drawing of the Baku City Circuit layout in warm copper tones.",
    caption: "Layout of the Baku City Circuit, drawn from OpenStreetMap data."
  },
  {
    circuitSlug: "baku-city-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "President.az",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_4.jpg",
    seriesScope: ["f1"],
    credit: "Photo: President.az, CC BY 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_4.jpg" target="_blank" rel="noopener noreferrer">President.az</a>, via <a href="https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_4.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0"
  }
]

export default photos
