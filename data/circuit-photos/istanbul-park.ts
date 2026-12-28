import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "istanbul-park",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "aveaoz",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_Airport,_Metro_Entry.jpg",
    seriesScope: "agnostic",
    credit: "Photo: aveaoz, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_Airport,_Metro_Entry.jpg" target="_blank" rel="noopener noreferrer">aveaoz</a>, via <a href="https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_Airport,_Metro_Entry.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Adbar",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Adbar, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg" target="_blank" rel="noopener noreferrer">Adbar</a>, via <a href="https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "istanbul-park",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Homonihilis",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Istanbul_park_turn_1_and_pit_lane_exit.JPG",
    seriesScope: "agnostic",
    credit: "Photo: Homonihilis, CC BY 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Istanbul_park_turn_1_and_pit_lane_exit.JPG" target="_blank" rel="noopener noreferrer">Homonihilis</a>, via <a href="https://commons.wikimedia.org/wiki/File:Istanbul_park_turn_1_and_pit_lane_exit.JPG" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>',
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0"
  }
]

export default photos
