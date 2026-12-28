import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Oleg Yunakov",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Zayed_International_Airport_-_01.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Oleg Yunakov, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Zayed_International_Airport_-_01.jpg" target="_blank" rel="noopener noreferrer">Oleg Yunakov</a>, via <a href="https://commons.wikimedia.org/wiki/File:Zayed_International_Airport_-_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Pi3.124",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:YasMarina2.jpeg",
    seriesScope: "agnostic",
    credit: "Photo: Pi3.124, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:YasMarina2.jpeg" target="_blank" rel="noopener noreferrer">Pi3.124</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:YasMarina2.jpeg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    licenceCheckedOn: "2026-12-18",
    alt: "The empty start/finish straight and pit building at Yas Marina Circuit, with the start lights overhead and the Yas Marina hotel tower behind.",
    caption:
      "The empty start/finish straight and pit building at Yas Marina Circuit, with the Yas Marina hotel tower behind."
  },
  {
    circuitSlug: "yas-marina-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Jamie C2009",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:GP2_2011_Final_Abu_Dhabi_008.jpg",
    seriesScope: ["f1"],
    credit: "Photo: Jamie C2009, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:GP2_2011_Final_Abu_Dhabi_008.jpg" target="_blank" rel="noopener noreferrer">Jamie C2009</a>, via <a href="https://commons.wikimedia.org/wiki/File:GP2_2011_Final_Abu_Dhabi_008.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  }
]

export default photos
