import { existsSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import {
  CIRCUIT_IMAGE_CREDITS,
  RACE_SERIES_IMAGE_OVERRIDES,
  raceCardImage,
  raceImageAlt,
  racePhotoCaption,
  resolveRaceImage,
  type RaceSeriesImageOverride
} from "@/lib/race-series-image"
import {
  VENUE_PHOTO_RACES,
  VENUE_STORED_PHOTOS
} from "@/lib/venue-photo-races.test-data"

const F1_PHOTO = "https://cdn.example/circuit-images/mexico.webp"
const FE_PHOTO = "https://cdn.example/series/formula-e/mexico.webp"
const MOTO_PHOTO = "https://cdn.example/series/motogp/lusail.webp"

const mexico = {
  name: "Mexico City E-Prix 2027",
  slug: "mexico-city-e-prix-2027-formula-e-2027",
  country: "Mexico",
  date: "2027-01-16T00:00:00.000Z",
  series: { slug: "formula-e", short_name: "FE", accent_color: "#00b1eb" },
  circuit: {
    name: "Autódromo Hermanos Rodríguez",
    country: "Mexico",
    image_url: F1_PHOTO,
    timezone_id: "America/Mexico_City"
  }
}

const VENUE_WORDS =
  /austin|tokyo|americas|miami|sanya|jeddah|monaco|shanghai|brands|excel|london/i

describe("series-aware race photos", () => {
  it("ships licensed photographs from this site", () => {
    expect(RACE_CARD_PHOTOS).toHaveLength(65)
    expect(RACE_SERIES_IMAGE_OVERRIDES).toHaveLength(120)
    const srcs = new Set(
      RACE_SERIES_IMAGE_OVERRIDES.map(entry => entry.imageUrl)
    )
    expect(srcs.size).toBe(65)
    for (const photo of RACE_CARD_PHOTOS) {
      expect(photo.src.startsWith("/images/race-cards/")).toBe(true)
      expect(photo.src.endsWith(".webp")).toBe(true)
      expect(photo.src).not.toMatch(/^https?:/)
      if (photo.sourceName === "Pexels") {
        expect(photo.commonsUrl).toMatch(
          /^https:\/\/www\.pexels\.com\/photo\/\d+\/$/
        )
        expect(photo.licence).toBe("Pexels License")
        expect(photo.licenceUrl).toBe("https://www.pexels.com/license/")
      } else if (photo.sourceName === "Flickr") {
        expect(photo.commonsUrl).toMatch(
          /^https:\/\/www\.flickr\.com\/photos\/[^/]+\/\d+\/?$/
        )
        expect(photo.licence).toMatch(/^CC BY(?:-SA)? \d/)
      } else {
        expect(photo.sourceName).toBeUndefined()
        expect(photo.commonsUrl).toMatch(
          /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/
        )
      }
      expect(photo.author.trim().length).toBeGreaterThan(0)
      expect(photo.alt.trim().length).toBeGreaterThan(0)
      expect(
        photo.licence === "public domain" ||
          photo.licence === "Pexels License" ||
          /^CC BY(?:-SA)? \d/.test(photo.licence) ||
          photo.licence.startsWith("CC0")
      ).toBe(true)
      if (photo.licence.startsWith("CC BY")) {
        expect(photo.licenceUrl).toMatch(
          /^https:\/\/creativecommons\.org\/licenses\/by/
        )
      }
      if (photo.licence.includes("BY-SA")) {
        expect(photo.licence).toMatch(/CC BY-SA/)
      }
      expect(existsSync(path.join(process.cwd(), "public", photo.src))).toBe(
        true
      )
    }
    const slugs = RACE_SERIES_IMAGE_OVERRIDES.map(entry => entry.raceSlug)
    expect(new Set(slugs).size).toBe(120)
    for (const gap of [
      "spanish-grand-prix-2026-f1-2026",
      "grand-prix-of-japan-2027-motogp-2027",
      "grand-prix-of-malaysia-2027-motogp-2027"
    ]) {
      expect(slugs).not.toContain(gap)
    }
  })

  it("credits the Qatar, Abu Dhabi and Monaco Formula 1 cards with licensed photos", () => {
    for (const [slug, src, author] of [
      [
        "qatar-grand-prix-2026-f1-2026",
        "/images/race-cards/lusail-motogp.webp",
        "Box Repsol"
      ],
      [
        "abu-dhabi-grand-prix-2026-f1-2026",
        "/images/race-cards/yas-marina-formula-1-night.webp",
        "JiteshJagadish"
      ],
      [
        "monaco-grand-prix-2027-f1-2027",
        "/images/race-cards/monaco-harbour-grand-prix.webp",
        "Gabriel Hutchinson Photography"
      ]
    ] as const) {
      const image = raceCardImage({
        slug,
        series: { slug: "f1", short_name: "F1" },
        circuit: { image_url: F1_PHOTO, name: "Circuit" }
      })
      expect(image.src).toBe(src)
      expect(image.credit?.author).toBe(author)
      expect(image.credit?.commonsUrl).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/
      )
    }
  })

  it("gives the Indianapolis 500 a credited from-the-stands hero", () => {
    const image = raceCardImage({
      slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
      series: { slug: "indycar", short_name: "IndyCar" },
      circuit: { name: "Indianapolis Motor Speedway" }
    })
    expect(image.src).toBe(
      "/images/race-cards/ims-infield-from-stands-2026.webp"
    )
    expect(image.credit).toMatchObject({
      author: "Michael Barera",
      licence: "CC BY-SA 4.0",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg"
    })
    expect(image.alt).toContain("seen from a spectator stand")
  })

  it("captions the Lusail photograph as 2015 MotoGP action on Formula 1 only", () => {
    const qatar = {
      slug: "qatar-grand-prix-2026-f1-2026",
      series: { slug: "f1", short_name: "F1" },
      circuit: { name: "Lusail International Circuit" }
    }
    expect(racePhotoCaption(qatar)).toBe("2015 MotoGP action")
    expect(
      racePhotoCaption({
        slug: "grand-prix-of-qatar-2027-motogp-2027",
        series: { slug: "motogp", short_name: "MotoGP" },
        circuit: { name: "Lusail International Circuit" }
      })
    ).toBeNull()
    expect(
      racePhotoCaption({
        slug: "monaco-grand-prix-2027-f1-2027",
        series: { slug: "f1", short_name: "F1" },
        circuit: { name: "Circuit de Monaco" }
      })
    ).toBeNull()
  })

  it("keeps the venue photo for Formula 1 and withholds it from other series", () => {
    expect(
      resolveRaceImage({
        series: { slug: "f1", short_name: "F1" },
        circuit: { image_url: F1_PHOTO, name: "Lusail International Circuit" }
      })
    ).toBe(F1_PHOTO)
    expect(
      resolveRaceImage({
        series: { short_name: "F1" },
        circuit: { image_url: F1_PHOTO }
      })
    ).toBe(F1_PHOTO)
    expect(resolveRaceImage(mexico)).toBe(
      "/images/race-cards/mexico-city-formula-e.webp"
    )
    expect(
      resolveRaceImage({
        name: "Grand Prix of Qatar 2027",
        series: { slug: "motogp", short_name: "MotoGP" },
        circuit: { name: "Lusail International Circuit", image_url: F1_PHOTO }
      })
    ).toBeNull()
    expect(
      resolveRaceImage({
        series: { slug: "wec", short_name: "WEC" },
        circuit: { image_url: F1_PHOTO }
      })
    ).toBeNull()
    expect(
      resolveRaceImage({
        series: { slug: "indycar", short_name: "IndyCar" },
        circuit: { image_url: F1_PHOTO }
      })
    ).toBeNull()
    expect(
      resolveRaceImage({
        circuit: { image_url: F1_PHOTO }
      })
    ).toBeNull()
    expect(
      resolveRaceImage({
        series: { slug: "f1", short_name: "F1" },
        circuit: { image_url: "/assets/placeholder.jpg" }
      })
    ).toBeNull()
  })

  it("prefers a per-race photo, then a race slug, then a series and circuit", () => {
    const overrides: RaceSeriesImageOverride[] = [
      {
        seriesSlug: "formula-e",
        circuitName: "Autodromo Hermanos Rodriguez",
        imageUrl: FE_PHOTO
      },
      {
        raceSlug: "qatar-grand-prix-motogp-2027",
        imageUrl: MOTO_PHOTO
      },
      {
        seriesSlug: "motogp",
        circuitName: "Lusail International Circuit",
        imageUrl: "https://cdn.example/series/motogp/lusail-generic.webp"
      }
    ]

    expect(
      resolveRaceImage({ ...mexico, raceImageUrl: FE_PHOTO }, overrides)
    ).toBe(FE_PHOTO)
    expect(resolveRaceImage(mexico, overrides)).toBe(FE_PHOTO)
    expect(
      resolveRaceImage(
        {
          slug: "qatar-grand-prix-motogp-2027",
          series: { slug: "motogp", short_name: "MotoGP" },
          circuit: {
            name: "Lusail International Circuit",
            image_url: F1_PHOTO
          }
        },
        overrides
      )
    ).toBe(MOTO_PHOTO)
    expect(
      resolveRaceImage(
        {
          series: { slug: "motogp" },
          circuit: { name: "Lusail International Circuit", image_url: F1_PHOTO }
        },
        overrides
      )
    ).toBe("https://cdn.example/series/motogp/lusail-generic.webp")
  })

  it("describes the card without a venue photo for other series", () => {
    const imageless = {
      ...mexico,
      name: "Imageless E-Prix 2027",
      slug: "imageless-e-prix-2027-formula-e-2027"
    }
    const card = raceCardImage(imageless)
    expect(card.src).toBeNull()
    expect(card.credit).toBeNull()
    expect(card.fallback.title).toBe("Imageless E-Prix 2027")
    expect(card.fallback.circuitName).toBe("Autódromo Hermanos Rodríguez")
    expect(card.fallback.series).toBe("FE")
    expect(card.fallback.country).toBe("Mexico")
    expect(card.fallback.dateLabel).toMatch(/2027/)
    expect(card.alt).toBe(
      `FE Imageless E-Prix 2027 at Autódromo Hermanos Rodríguez, Mexico, ${card.fallback.dateLabel}`
    )
    expect(card.alt).not.toMatch(/pit\s*lane|placeholder\.jpg|supabase/i)

    const licensed = raceCardImage(mexico)
    expect(licensed.src).toBe("/images/race-cards/mexico-city-formula-e.webp")
    expect(licensed.alt).toBe(
      "Formula E cars on track at the Autódromo Hermanos Rodríguez"
    )
    expect(licensed.credit?.author).toBe("Eder Lozada")
    expect(licensed.credit?.licence).toBe("CC BY 4.0")
    expect(licensed.fallback.alt).toContain("Mexico City E-Prix 2027")

    const f1 = raceCardImage({
      name: "Mexico City Grand Prix 2027",
      country: "Mexico",
      date: "2027-10-31T00:00:00.000Z",
      series: { slug: "f1", short_name: "F1", accent_color: "#e10600" },
      circuit: {
        name: "Autódromo Hermanos Rodríguez",
        image_url: F1_PHOTO
      }
    })
    expect(f1.src).toBe(F1_PHOTO)
    expect(f1.alt.startsWith("F1 Mexico City Grand Prix 2027 at ")).toBe(true)
  })

  it("keeps a true description when the photograph is not the card's venue", () => {
    const london = raceCardImage({
      name: "London E-Prix 2027 (Race 1)",
      slug: "london-e-prix-2027-race-1-formula-e-2027",
      series: { slug: "formula-e", short_name: "FE" },
      circuit: {
        name: "ExCeL London",
        image_url: F1_PHOTO
      }
    })
    expect(london.src).toBe("/images/race-cards/formula-e-porsche.webp")
    expect(london.alt).toBe("A Formula E car on track")
    expect(london.alt).not.toMatch(VENUE_WORDS)
    expect(london.credit?.licence).toBe("CC BY-SA 2.0")
    expect(london.credit?.licenceUrl).toBe(
      "https://creativecommons.org/licenses/by-sa/2.0"
    )

    const zandvoort = raceCardImage({
      name: "Zandvoort E-Prix 2027 (Race 1)",
      slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
      series: { slug: "formula-e", short_name: "FE" },
      circuit: { name: "Circuit Zandvoort", image_url: F1_PHOTO }
    })
    expect(zandvoort.alt).toBe("Aerial view of Circuit Zandvoort")
    expect(zandvoort.alt).not.toMatch(/formula|e-prix|racing|\brace\b/i)

    const japan = resolveRaceImage({
      slug: "grand-prix-of-japan-2027-motogp-2027",
      series: { slug: "motogp", short_name: "MotoGP" },
      circuit: { name: "Mobility Resort Motegi", image_url: F1_PHOTO }
    })
    expect(japan).toBeNull()

    const credit = renderToStaticMarkup(
      createElement(RacePhotoCredit, {
        credit: {
          author: "Morio",
          licence: "CC BY-SA 4.0",
          licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          commonsUrl:
            "https://commons.wikimedia.org/wiki/File:Pascal_Wehrlein_2024_Tokyo_Qualify-Duel.jpg"
        }
      })
    )
    expect(credit).toContain("Morio")
    expect(credit).toContain("CC BY-SA 4.0")
    expect(credit).toContain("https://creativecommons.org/licenses/by-sa/4.0")
    expect(credit).toContain("Wikimedia Commons")
    expect(credit).not.toMatch(/\/cursor\/|handoff|series_wrong_circuit/)
  })

  it("shows credited venue photographs on the Austin and Miami E-Prix cards", () => {
    const austin = raceCardImage({
      name: "Austin E-Prix 2027",
      slug: "austin-e-prix-2027-formula-e-2027",
      series: { slug: "formula-e", short_name: "FE" },
      circuit: { name: "Circuit of The Americas", image_url: F1_PHOTO }
    })
    expect(austin.src).toBe("/images/race-cards/austin-cota-tower-view.webp")
    expect(austin.alt).toBe(
      "Circuit of the Americas seen from the observation tower, with the track winding through Turns 3 to 16 under a clear blue sky."
    )
    expect(austin.credit?.author).toBe("pedrik")
    expect(austin.credit?.licence).toBe("CC BY 2.0")

    const miami = raceCardImage({
      name: "Miami E-Prix 2027",
      slug: "miami-e-prix-2027-formula-e-2027",
      series: { slug: "formula-e", short_name: "FE" },
      circuit: {
        name: "Miami International Autodrome",
        image_url: F1_PHOTO
      }
    })
    expect(miami.src).toBe(
      "/images/race-cards/miami-hard-rock-stadium-exterior.webp"
    )
    expect(miami.alt).toBe(
      "Hard Rock Stadium in Miami Gardens, the centrepiece of the Miami International Autodrome, seen from its paved forecourt under a cloudy sky."
    )
    expect(miami.credit?.author).toBe("Bobak Ha'Eri")
    expect(miami.credit?.licence).toBe("CC BY 3.0")
  })

  it("shows credited venue photographs on the Jeddah, Monaco, Shanghai and Sanya E-Prix cards", () => {
    const cases = [
      [
        "sanya-e-prix-2027-formula-e-2027",
        "Sanya Street Circuit (Haitang Bay Circuit)",
        "/images/race-cards/sanya-haitang-bay-aerial.webp",
        "Charlie fong",
        "CC BY-SA 4.0",
        /Haitang Bay.*Sanya/
      ],
      [
        "jeddah-e-prix-2027-race-1-formula-e-2027",
        "Jeddah Corniche Circuit",
        "/images/race-cards/jeddah-yacht-club-corniche.webp",
        "Kolaiel",
        "CC0",
        /Jeddah Corniche Circuit/
      ],
      [
        "jeddah-e-prix-2027-race-2-formula-e-2027",
        "Jeddah Corniche Circuit",
        "/images/race-cards/jeddah-yacht-club-corniche.webp",
        "Kolaiel",
        "CC0",
        /Jeddah Corniche Circuit/
      ],
      [
        "monaco-e-prix-2027-race-1-formula-e-2027",
        "Circuit de Monaco",
        "/images/race-cards/monaco-formula-e-harbour.webp",
        "Jaguar MENA",
        "CC BY 2.0",
        /Circuit de Monaco/
      ],
      [
        "monaco-e-prix-2027-race-2-formula-e-2027",
        "Circuit de Monaco",
        "/images/race-cards/monaco-formula-e-harbour.webp",
        "Jaguar MENA",
        "CC BY 2.0",
        /Circuit de Monaco/
      ],
      [
        "shanghai-e-prix-2027-race-1-formula-e-2027",
        "Shanghai International Circuit",
        "/images/race-cards/shanghai-international-circuit-aerial.webp",
        "Planet Labs, Inc.",
        "CC BY-SA 4.0",
        /Shanghai International Circuit/
      ],
      [
        "shanghai-e-prix-2027-race-2-formula-e-2027",
        "Shanghai International Circuit",
        "/images/race-cards/shanghai-international-circuit-aerial.webp",
        "Planet Labs, Inc.",
        "CC BY-SA 4.0",
        /Shanghai International Circuit/
      ]
    ] as const

    for (const [slug, circuitName, src, author, licence, altPattern] of cases) {
      const image = raceCardImage({
        name: slug,
        slug,
        series: { slug: "formula-e", short_name: "FE" },
        circuit: { name: circuitName, image_url: F1_PHOTO }
      })
      expect(image.src, slug).toBe(src)
      expect(image.src, slug).not.toBe("/images/race-cards/formula-e-car.webp")
      expect(image.credit?.author, slug).toBe(author)
      expect(image.credit?.licence, slug).toBe(licence)
      expect(image.alt, slug).toMatch(altPattern)
    }
  })

  it("does not repeat the series when the race name already contains it", () => {
    expect(
      raceImageAlt({
        name: "Imageless Formula E E-Prix",
        series: "Formula E",
        circuitName: "Imageless Port Circuit",
        country: "Portugal"
      })
    ).toBe("Imageless Formula E E-Prix at Imageless Port Circuit, Portugal")
  })

  it("credits every stored Formula 1 venue photo by its site path", () => {
    const stored = RACE_CARD_PHOTOS.filter(photo => photo.circuitImageUrl)
    expect(stored).toHaveLength(24)
    expect(CIRCUIT_IMAGE_CREDITS.size).toBe(24)
    for (const photo of stored) {
      expect(photo.circuitImageUrl).toBe(photo.src)
      expect(photo.circuitImageUrl).toMatch(
        /^\/images\/race-cards\/[a-z0-9-]+\.webp$/
      )
    }
    const suzuka = stored.find(photo => photo.src.includes("suzuka"))!
    const card = raceCardImage({
      name: "Japanese Grand Prix 2028",
      slug: "japanese-grand-prix-2028-f1-2028",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: {
        name: "Suzuka International Racing Course",
        image_url: suzuka.circuitImageUrl
      }
    })
    expect(card.src).toBe(suzuka.circuitImageUrl)
    expect(card.credit).toEqual({
      author: "Morio",
      licence: "CC BY-SA 3.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      commonsUrl: suzuka.commonsUrl
    })
    expect(card.alt).toBe(suzuka.alt)
  })

  it("credits the listed Formula 1 seasons at the swapped venues from this site", () => {
    const card = raceCardImage({
      name: "Belgian Grand Prix 2026",
      slug: "belgian-grand-prix-2026-f1-2026",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: {
        name: "Circuit de Spa-Francorchamps",
        image_url: "https://cdn.example/old-uncredited.jpg"
      }
    })
    expect(card.src).toBe("/images/race-cards/spa-formula-1.webp")
    expect(card.credit?.author).toBe("FrDr")
    expect(card.credit?.licence).toBe("CC BY-SA 4.0")
  })

  it("credits the Jeddah photo to its photographer on Pexels", () => {
    const listed = raceCardImage({
      name: "Saudi Arabian Grand Prix 2027",
      slug: "saudi-arabian-grand-prix-2027-f1-2027",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: {
        name: "Jeddah Corniche Circuit",
        image_url: "https://cdn.example/old-uncredited.jpg"
      }
    })
    expect(listed.src).toBe("/images/race-cards/jeddah-formula-1.webp")
    expect(listed.credit).toEqual({
      author: "Irfan Rahat",
      licence: "Pexels License",
      licenceUrl: "https://www.pexels.com/license/",
      commonsUrl: "https://www.pexels.com/photo/12692700/",
      sourceName: "Pexels"
    })
    const stored = raceCardImage({
      name: "Saudi Arabian Grand Prix 2028",
      slug: "saudi-arabian-grand-prix-2028-f1-2028",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: {
        name: "Jeddah Corniche Circuit",
        image_url: "/images/race-cards/jeddah-formula-1.webp"
      }
    })
    expect(stored.credit).toEqual(listed.credit)
    expect(stored.alt).toBe(listed.alt)
  })

  it("leaves an uncredited stored photo without a credit", () => {
    const card = raceCardImage({
      name: "Saudi Arabian Grand Prix 2028",
      slug: "saudi-arabian-grand-prix-2028-f1-2028",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: {
        name: "Jeddah Corniche Circuit",
        image_url: "https://cdn.example/jeddah.jpg"
      }
    })
    expect(card.src).toBe("https://cdn.example/jeddah.jpg")
    expect(card.credit).toBeNull()
  })
})

describe("races at venues with a swapped photo", () => {
  const photoBySrc = new Map(RACE_CARD_PHOTOS.map(photo => [photo.src, photo]))

  it("stores a credited site photo for each of the 24 venues", () => {
    const stored = Object.values(VENUE_STORED_PHOTOS)
    expect(stored).toHaveLength(24)
    for (const src of stored) {
      expect(CIRCUIT_IMAGE_CREDITS.has(src)).toBe(true)
    }
  })

  it("never shows a photo without its credit, in any series or season", () => {
    expect(VENUE_PHOTO_RACES.length).toBeGreaterThan(100)
    const uncredited: string[] = []
    for (const race of VENUE_PHOTO_RACES) {
      const card = raceCardImage({
        name: race.slug,
        slug: race.slug,
        series: { slug: race.series, short_name: null, accent_color: null },
        circuit: {
          name: race.circuit,
          image_url: VENUE_STORED_PHOTOS[race.circuit]
        }
      })
      if (!card.src) continue
      const photo = photoBySrc.get(card.src)
      if (
        !photo ||
        card.credit?.author !== photo.author ||
        card.credit?.commonsUrl !== photo.commonsUrl
      ) {
        uncredited.push(race.slug)
      }
    }
    expect(uncredited).toEqual([])
  })

  it("credits a future Formula 1 season that is not listed yet", () => {
    for (const [circuit, stored] of Object.entries(VENUE_STORED_PHOTOS)) {
      const card = raceCardImage({
        name: `${circuit} 2030`,
        slug: `future-grand-prix-2030-f1-2030-${circuit.length}`,
        series: { slug: "f1", short_name: "F1", accent_color: null },
        circuit: { name: circuit, image_url: stored }
      })
      expect(card.src).toBe(stored)
      expect(card.credit?.author).toBe(photoBySrc.get(stored)?.author)
    }
  })

  it("keeps the Barcelona photo off the Spanish Grand Prix in Madrid and credits the 2027 IFEMA photo", () => {
    const card2026 = raceCardImage({
      name: "Spanish Grand Prix 2026",
      slug: "spanish-grand-prix-2026-f1-2026",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: { name: "Madring", image_url: null }
    })
    expect(card2026.src).toBeNull()
    expect(card2026.src).not.toBe("/images/race-cards/madring-formula-1.webp")
    expect(card2026.credit).toBeNull()

    const card2027 = raceCardImage({
      name: "Spanish Grand Prix 2027",
      slug: "spanish-grand-prix-2027-f1-2027",
      series: { slug: "f1", short_name: "F1", accent_color: null },
      circuit: { name: "Madring", image_url: "/assets/placeholder.jpg" }
    })
    expect(card2027.src).toBe("/images/race-cards/madring-ifema-madrid.webp")
    expect(card2027.src).not.toBe("/images/race-cards/barcelona-formula-1.webp")
    expect(card2027.alt).toContain("IFEMA Madrid")
    expect(card2027.alt).toContain("Madring")
    expect(card2027.credit).toMatchObject({
      author: "Siobhan Leachman",
      licence: "CC0"
    })
  })
})
