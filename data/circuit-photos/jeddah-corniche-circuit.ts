import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "CAPTAIN RAJU",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:King_Abdulaziz_International_Airport_in_2022.01.jpg",
    seriesScope: "agnostic",
    credit: "Photo: CAPTAIN RAJU, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:King_Abdulaziz_International_Airport_in_2022.01.jpg" target="_blank" rel="noopener noreferrer">CAPTAIN RAJU</a>, via <a href="https://commons.wikimedia.org/wiki/File:King_Abdulaziz_International_Airport_in_2022.01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "OpenStreetMap contributors",
    sourcePageUrl: "https://www.openstreetmap.org/#map=16/21.6319/39.1044",
    seriesScope: "agnostic",
    credit:
      "Track layout: drawn from OpenStreetMap data, © OpenStreetMap contributors, ODbL",
    creditHtml:
      'Track layout: drawn from <a href="https://www.openstreetmap.org/#map=16/21.6319/39.1044" target="_blank" rel="noopener noreferrer">OpenStreetMap data</a>, © OpenStreetMap contributors, <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="license noopener noreferrer">ODbL</a>',
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    licenceCheckedOn: "2026-12-18",
    alt: "Line drawing of the Jeddah Corniche Circuit layout in warm copper tones.",
    caption:
      "Layout of the Jeddah Corniche Circuit, drawn from OpenStreetMap data."
  },
  {
    circuitSlug: "jeddah-corniche-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Ilmarry",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:MOSQUE-ON-WATER.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Ilmarry, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:MOSQUE-ON-WATER.jpg" target="_blank" rel="noopener noreferrer">Ilmarry</a>, via <a href="https://commons.wikimedia.org/wiki/File:MOSQUE-ON-WATER.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  }
]

export default photos
