import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "indianapolis-motor-speedway-road-course",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "tpsdave",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: tpsdave, CC0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg" target="_blank" rel="noopener noreferrer">tpsdave</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    alt: "Aerial view of Indianapolis Motor Speedway looking north, with the road course winding through the infield of the oval and grandstands along the main straight.",
    caption:
      "Indianapolis Motor Speedway from the air in 2016, with the road course inside the oval."
  }
]

export default photos
