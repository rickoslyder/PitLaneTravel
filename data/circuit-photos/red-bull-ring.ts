import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Robert Kropf",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2022-04-21_Knittelfeld_Bahnhof4.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Robert Kropf, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2022-04-21_Knittelfeld_Bahnhof4.jpg" target="_blank" rel="noopener noreferrer">Robert Kropf</a>, via <a href="https://commons.wikimedia.org/wiki/File:2022-04-21_Knittelfeld_Bahnhof4.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Vanessa Machelett",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Vanessa Machelett, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg" target="_blank" rel="noopener noreferrer">Vanessa Machelett</a>, via <a href="https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "red-bull-ring",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "United Autosports",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg",
    seriesScope: ["wec"],
    credit: "Photo: United Autosports, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg" target="_blank" rel="noopener noreferrer">United Autosports</a>, via <a href="https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  }
]

export default photos
