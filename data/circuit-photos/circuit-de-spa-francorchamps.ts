import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Japplemedia",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Station_Verviers-Centraal.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Japplemedia, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Station_Verviers-Centraal.jpg" target="_blank" rel="noopener noreferrer">Japplemedia</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Station_Verviers-Centraal.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "United Autosports",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg",
    seriesScope: ["wec"],
    credit:
      "Photo: United Autosports, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg" target="_blank" rel="noopener noreferrer">United Autosports</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Nathanael Majoros",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Spa-Francorchamps_overview.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Nathanael Majoros, CC BY-SA 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Spa-Francorchamps_overview.jpg" target="_blank" rel="noopener noreferrer">Nathanael Majoros</a>, via <a href="https://commons.wikimedia.org/wiki/File:Spa-Francorchamps_overview.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-stand-gold-3-eau-rouge-raidillon",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "ContextCreator",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg",
    seriesScope: ["f1"],
    credit: "Photo: ContextCreator, CC0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg" target="_blank" rel="noopener noreferrer">ContextCreator</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="license noopener noreferrer">CC0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    licenceCheckedOn: "2026-12-18",
    alt: "Eau Rouge and Raidillon at Spa-Francorchamps with an empty track, the grandstand opposite and marshals beside the circuit.",
    caption:
      "Eau Rouge and Raidillon at Spa-Francorchamps with an empty track.",
    creditPage: true
  },
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-stand-gold-1-pit-straight",
    sizes: [
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ],
    author: "ph-stop",
    sourcePageUrl: "https://www.flickr.com/photos/ph-stop/2851043587",
    seriesScope: ["f1"],
    credit: "Photo: ph-stop, CC BY-SA 2.0 (cropped), via Flickr",
    creditHtml:
      'Photo: <a href="https://www.flickr.com/photos/ph-stop/2851043587" target="_blank" rel="noopener noreferrer">ph-stop</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a> (cropped), via <a href="https://www.flickr.com/photos/ph-stop/2851043587" target="_blank" rel="noopener noreferrer">Flickr</a>',
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    alt: "The covered Gold 1 grandstand opposite the pit lane at Spa-Francorchamps, full of fans, with crowds on the Raidillon hillside behind",
    caption:
      "Gold 1 grandstand opposite the pit lane at Spa-Francorchamps (2008).",
    creditPage: true
  }
]

export default photos
