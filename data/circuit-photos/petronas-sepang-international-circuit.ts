import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "petronas-sepang-international-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Craig",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Craig, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg" target="_blank" rel="noopener noreferrer">Craig</a>, via <a href="https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:KLIA_MTB%26Tower.jpg"
  },
  {
    circuitSlug: "petronas-sepang-international-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Postmortem",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg",
    seriesScope: ["motogp"],
    credit: "Photo: Postmortem, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg" target="_blank" rel="noopener noreferrer">Postmortem</a>, via <a href="https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg"
  },
  {
    circuitSlug: "petronas-sepang-international-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "mondayblues",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Sepang_International_Circuit.JPG",
    seriesScope: "agnostic",
    credit: "Photo: mondayblues, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Sepang_International_Circuit.JPG" target="_blank" rel="noopener noreferrer">mondayblues</a>, via <a href="https://commons.wikimedia.org/wiki/File:Sepang_International_Circuit.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  }
]

export default photos
