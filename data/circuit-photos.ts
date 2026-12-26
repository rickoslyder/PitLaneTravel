/**
 * Licensed circuit photographs for the circuit hubs.
 *
 * Each circuit's records live in data/circuit-photos/<circuit slug>.ts. To add
 * a circuit, create its module, then import and spread it below. The order
 * here is the order of CIRCUIT_PHOTOS.
 *
 * Files live in public/images/circuits/<circuit slug>/<slot>-<width>.webp,
 * unless a size names its own `file` in that folder.
 * `creditHtml` is the visible credit: the author and the source are linked to
 * the file page, and the licence is named once. `credit` is the same line as
 * plain text.
 */

import albertParkCircuit from "./circuit-photos/albert-park-circuit"
import autodromoEnzoEDinoFerrari from "./circuit-photos/autodromo-enzo-e-dino-ferrari"
import autodromoHermanosRodriguez from "./circuit-photos/autodromo-hermanos-rodriguez"
import autodromoInternacionalDoAlgarve from "./circuit-photos/autodromo-internacional-do-algarve"
import autodromoInternazionaleDelMugello from "./circuit-photos/autodromo-internazionale-del-mugello"
import autodromoJoseCarlosPace from "./circuit-photos/autodromo-jose-carlos-pace"
import autodromoNazionaleMonza from "./circuit-photos/autodromo-nazionale-monza"
import autodromoOscarYJuanGalvez from "./circuit-photos/autodromo-oscar-y-juan-galvez"
import automotodromBrno from "./circuit-photos/automotodrom-brno"
import bahrainInternationalCircuit from "./circuit-photos/bahrain-international-circuit"
import bakuCityCircuit from "./circuit-photos/baku-city-circuit"
import balatonParkCircuit from "./circuit-photos/balaton-park-circuit"
import brandsHatch from "./circuit-photos/brands-hatch"
import bugattiCircuit from "./circuit-photos/bugatti-circuit"
import changInternationalCircuit from "./circuit-photos/chang-international-circuit"
import circuitDeBarcelonaCatalunya from "./circuit-photos/circuit-de-barcelona-catalunya"
import circuitDeLaSarthe from "./circuit-photos/circuit-de-la-sarthe"
import circuitDeMonaco from "./circuit-photos/circuit-de-monaco"
import circuitDeSpaFrancorchamps from "./circuit-photos/circuit-de-spa-francorchamps"
import circuitGillesVilleneuve from "./circuit-photos/circuit-gilles-villeneuve"
import circuitOfTheAmericas from "./circuit-photos/circuit-of-the-americas"
import circuitRicardoTormo from "./circuit-photos/circuit-ricardo-tormo"
import circuitZandvoort from "./circuit-photos/circuit-zandvoort"
import circuitoDeJerezAngelNieto from "./circuit-photos/circuito-de-jerez-angel-nieto"
import fujiSpeedway from "./circuit-photos/fuji-speedway"
import hungaroring from "./circuit-photos/hungaroring"
import indianapolisMotorSpeedway from "./circuit-photos/indianapolis-motor-speedway"
import indianapolisMotorSpeedwayRoadCourse from "./circuit-photos/indianapolis-motor-speedway-road-course"
import istanbulPark from "./circuit-photos/istanbul-park"
import jeddahCornicheCircuit from "./circuit-photos/jeddah-corniche-circuit"
import lasVegasStripCircuit from "./circuit-photos/las-vegas-strip-circuit"
import lusailInternationalCircuit from "./circuit-photos/lusail-international-circuit"
import madring from "./circuit-photos/madring"
import marinaBayStreetCircuit from "./circuit-photos/marina-bay-street-circuit"
import miamiInternationalAutodrome from "./circuit-photos/miami-international-autodrome"
import misanoWorldCircuitMarcoSimoncelli from "./circuit-photos/misano-world-circuit-marco-simoncelli"
import mobilityResortMotegi from "./circuit-photos/mobility-resort-motegi"
import motorlandAragon from "./circuit-photos/motorland-aragon"
import nashvilleSuperspeedway from "./circuit-photos/nashville-superspeedway"
import pertaminaMandalikaInternationalCircuit from "./circuit-photos/pertamina-mandalika-international-circuit"
import petronasSepangInternationalCircuit from "./circuit-photos/petronas-sepang-international-circuit"
import phillipIslandGrandPrixCircuit from "./circuit-photos/phillip-island-grand-prix-circuit"
import redBullRing from "./circuit-photos/red-bull-ring"
import sachsenring from "./circuit-photos/sachsenring"
import shanghaiInternationalCircuit from "./circuit-photos/shanghai-international-circuit"
import silverstoneCircuit from "./circuit-photos/silverstone-circuit"
import streetsOfWashingtonTemporaryCircuitAroundTheNationalMall from "./circuit-photos/streets-of-washington-temporary-circuit-around-the-national-mall"
import suzukaInternationalRacingCourse from "./circuit-photos/suzuka-international-racing-course"
import tempelhofAirportStreetCircuit from "./circuit-photos/tempelhof-airport-street-circuit"
import tokyoStreetCircuit from "./circuit-photos/tokyo-street-circuit"
import yasMarinaCircuit from "./circuit-photos/yas-marina-circuit"
import ttCircuitAssen from "./circuit-photos/tt-circuit-assen"
import adelaideStreetCircuit from "./circuit-photos/adelaide-street-circuit"
import autodromoInternacionalAyrtonSenna from "./circuit-photos/autodromo-internacional-ayrton-senna"
import circuitoDelJarama from "./circuit-photos/circuito-del-jarama"
import excelLondonCircuit from "./circuit-photos/excel-london-circuit"
import saoPauloStreetCircuit from "./circuit-photos/sao-paulo-street-circuit"
import type {
  CircuitPhoto,
  CircuitPhotoSlot,
  NightHeroPhoto
} from "./circuit-photos/types"

export type {
  CircuitPhoto,
  CircuitPhotoSize,
  CircuitPhotoSlot,
  NightHeroPhoto
} from "./circuit-photos/types"

export const CIRCUIT_PHOTOS: readonly CircuitPhoto[] = [
  ...albertParkCircuit,
  ...autodromoEnzoEDinoFerrari,
  ...autodromoHermanosRodriguez,
  ...autodromoInternacionalDoAlgarve,
  ...autodromoInternazionaleDelMugello,
  ...autodromoJoseCarlosPace,
  ...autodromoNazionaleMonza,
  ...autodromoOscarYJuanGalvez,
  ...automotodromBrno,
  ...bahrainInternationalCircuit,
  ...bakuCityCircuit,
  ...balatonParkCircuit,
  ...brandsHatch,
  ...bugattiCircuit,
  ...changInternationalCircuit,
  ...circuitDeBarcelonaCatalunya,
  ...circuitDeLaSarthe,
  ...circuitDeMonaco,
  ...circuitDeSpaFrancorchamps,
  ...circuitGillesVilleneuve,
  ...circuitOfTheAmericas,
  ...circuitRicardoTormo,
  ...circuitZandvoort,
  ...circuitoDeJerezAngelNieto,
  ...fujiSpeedway,
  ...hungaroring,
  ...indianapolisMotorSpeedway,
  ...indianapolisMotorSpeedwayRoadCourse,
  ...istanbulPark,
  ...jeddahCornicheCircuit,
  ...lasVegasStripCircuit,
  ...lusailInternationalCircuit,
  ...madring,
  ...marinaBayStreetCircuit,
  ...miamiInternationalAutodrome,
  ...misanoWorldCircuitMarcoSimoncelli,
  ...mobilityResortMotegi,
  ...motorlandAragon,
  ...nashvilleSuperspeedway,
  ...pertaminaMandalikaInternationalCircuit,
  ...petronasSepangInternationalCircuit,
  ...phillipIslandGrandPrixCircuit,
  ...redBullRing,
  ...sachsenring,
  ...shanghaiInternationalCircuit,
  ...silverstoneCircuit,
  ...streetsOfWashingtonTemporaryCircuitAroundTheNationalMall,
  ...suzukaInternationalRacingCourse,
  ...tempelhofAirportStreetCircuit,
  ...tokyoStreetCircuit,
  ...yasMarinaCircuit,
  ...ttCircuitAssen,
  ...adelaideStreetCircuit,
  ...autodromoInternacionalAyrtonSenna,
  ...circuitoDelJarama,
  ...excelLondonCircuit,
  ...saoPauloStreetCircuit
]

export function circuitPhotoSrc(
  photo: Pick<CircuitPhoto, "circuitSlug" | "slot"> &
    Partial<Pick<CircuitPhoto, "sizes">>,
  width: number
): string {
  const file =
    photo.sizes?.find(size => size.width === width)?.file ??
    `${photo.slot}-${width}.webp`
  return `/images/circuits/${photo.circuitSlug}/${file}`
}

export function circuitPhotoSrcSet(photo: CircuitPhoto): string {
  return photo.sizes
    .map(size => `${circuitPhotoSrc(photo, size.width)} ${size.width}w`)
    .join(", ")
}

export function findCircuitPhoto(
  circuitSlug: string,
  slot: CircuitPhotoSlot
): CircuitPhoto | null {
  return (
    CIRCUIT_PHOTOS.find(
      photo => photo.circuitSlug === circuitSlug && photo.slot === slot
    ) ?? null
  )
}

export function nightHeroPhoto(photo: CircuitPhoto): NightHeroPhoto | null {
  const { mobile, alt } = photo
  const size = photo.sizes[0]
  if (!photo.night || !mobile || !alt || !size) return null
  return {
    src: circuitPhotoSrc(photo, size.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: size.width,
    height: size.height,
    alt,
    creditHtml: photo.creditHtml,
    mobile: {
      src: `/images/circuits/${photo.circuitSlug}/${mobile.file}`,
      width: mobile.width,
      height: mobile.height
    }
  }
}

/** The night photograph a race page opens with, when one is filed for it. */
export function raceNightHero(
  raceSlug: string | null | undefined
): NightHeroPhoto | null {
  const photo = CIRCUIT_PHOTOS.find(entry =>
    entry.racePages?.some(race => race.slug === raceSlug)
  )
  return photo ? nightHeroPhoto(photo) : null
}
