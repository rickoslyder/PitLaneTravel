import type { CircuitPhoto } from "./types"

const photos: readonly CircuitPhoto[] = [
  {
    circuitSlug: "circuito-del-jarama",
    slot: "photo-hero",
    sizes: [
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ],
    author: "Benjamín Núñez González",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Jornada_de_puertas_abiertas,_Circuito_del_Jarama,_Madrid,_Espa%C3%B1a,_2016_02.jpg",
    seriesScope: ["formula-e"],
    credit:
      "Photo: Benjamín Núñez González, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
    creditHtml:
      'Photo: <a href="https://commons.wikimedia.org/wiki/File:Jornada_de_puertas_abiertas,_Circuito_del_Jarama,_Madrid,_Espa%C3%B1a,_2016_02.jpg" target="_blank" rel="noopener noreferrer">Benjamín Núñez González</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (cropped), via <a href="https://commons.wikimedia.org/wiki/File:Jornada_de_puertas_abiertas,_Circuito_del_Jarama,_Madrid,_Espa%C3%B1a,_2016_02.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>',
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    licenceCheckedOn: "2026-12-15",
    alt: "The main straight at Circuito del Jarama, looking down the track under a blue Hyundai gantry, with the pit building and its glazed control tower on the right and cars on the track ahead.",
    caption:
      "The main straight at Circuito del Jarama during the circuit's open day, October 2016."
  }
]

export default photos
