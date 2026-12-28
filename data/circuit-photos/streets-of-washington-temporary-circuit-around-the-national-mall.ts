import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug:
      "streets-of-washington-temporary-circuit-around-the-national-mall",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Sgt. 1st Class Curt Loter",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg",
    seriesScope: ["indycar"],
    credit:
      "Photo: Sgt. 1st Class Curt Loter, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg" target="_blank" rel="noopener noreferrer">Sgt. 1st Class Curt Loter</a>, via <a href="https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Freedom_250_Grand_Prix_9884082.jpg",
    alt: "A silver IndyCar with red stripes and white stars at the front of a line of race cars on a city street, with the dome of the U.S. Capitol beyond the catch fencing.",
    caption:
      "IndyCars on the Streets of Washington circuit at the Freedom 250 Grand Prix, August 23, 2026."
  }
]

export default photos
