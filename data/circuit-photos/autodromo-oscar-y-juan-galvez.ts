import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "autodromo-oscar-y-juan-galvez",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "TimBalTero",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Arco_del_autrodomo_de_buenos_aires_%22Oscar_y_Juan_G%C3%A1lvez%22.jpg",
    seriesScope: "agnostic",
    credit:
      "Photo: TimBalTero, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original.",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Arco_del_autrodomo_de_buenos_aires_%22Oscar_y_Juan_G%C3%A1lvez%22.jpg" target="_blank" rel="noopener noreferrer">TimBalTero</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Arco_del_autrodomo_de_buenos_aires_%22Oscar_y_Juan_G%C3%A1lvez%22.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>. Cropped from the original.',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    alt: "The white entrance arch of the Autódromo Oscar y Juan Gálvez in Buenos Aires, with a tall spire beside it."
  }
]

export default photos
