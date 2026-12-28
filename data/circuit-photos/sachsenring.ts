import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "sachsenring",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Carsten Steger",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: Carsten Steger, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg" target="_blank" rel="noopener noreferrer">Carsten Steger</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "Aerial view of the Sachsenring from the southwest, with the track looping around the paddock and the town of Hohenstein-Ernstthal beyond."
  }
]

export default photos
