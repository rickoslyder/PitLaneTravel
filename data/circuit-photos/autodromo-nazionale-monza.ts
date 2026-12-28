import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "DeCampo94",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg",
    seriesScope: "agnostic",
    credit: "Photo: DeCampo94, CC BY-SA 3.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg" target="_blank" rel="noopener noreferrer">DeCampo94</a>, via <a href="https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>',
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "crash71100",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg",
    seriesScope: "agnostic",
    credit: "Photo: crash71100, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg" target="_blank" rel="noopener noreferrer">crash71100</a>, via <a href="https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    circuitSlug: "autodromo-nazionale-monza",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Gzzz",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg",
    seriesScope: ["f1"],
    credit: "Photo: Gzzz, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg" target="_blank" rel="noopener noreferrer">Gzzz</a>, via <a href="https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  }
]

export default photos
