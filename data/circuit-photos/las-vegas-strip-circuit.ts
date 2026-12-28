import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-getting-there",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Another Believer",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Harry_Reid_International_Airport,_2025_-_01.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Another Believer, CC BY-SA 4.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Harry_Reid_International_Airport,_2025_-_01.jpg" target="_blank" rel="noopener noreferrer">Another Believer</a>, via <a href="https://commons.wikimedia.org/wiki/File:Harry_Reid_International_Airport,_2025_-_01.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Carol M. Highsmith",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Carol M. Highsmith, public domain, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg" target="_blank" rel="noopener noreferrer">Carol M. Highsmith</a>, via <a href="https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg" target="_blank" rel="noopener noreferrer">Public domain</a>',
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Night_aerial_view,_Las_Vegas,_Nevada,_04649u.jpg"
  },
  {
    circuitSlug: "las-vegas-strip-circuit",
    slot: "photo-overview",
    sizes: [
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ],
    author: "Notdjey",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Las_Vegas_by_night_2019_-_45946529144.jpg",
    seriesScope: "agnostic",
    credit: "Photo: Notdjey, CC BY 2.0, via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Las_Vegas_by_night_2019_-_45946529144.jpg" target="_blank" rel="noopener noreferrer">Notdjey</a>, via <a href="https://commons.wikimedia.org/wiki/File:Las_Vegas_by_night_2019_-_45946529144.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>',
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0"
  }
]

export default photos
