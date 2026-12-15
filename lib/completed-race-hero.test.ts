import { describe, expect, it } from "vitest"
import { completedRaceHeroPhoto } from "./completed-race-hero"
import { isMissingRaceImage } from "./race-image"
import { IMAGE_CREDIT_PHOTOS, photographFileKey } from "./image-credits"
import { slugify } from "./series"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"

describe("completedRaceHeroPhoto", () => {
  it("returns null without a slug", () => {
    expect(completedRaceHeroPhoto({ slug: null })).toBeNull()
  })

  it("uses the photograph filed for another season at the same circuit and series", () => {
    const photo = completedRaceHeroPhoto(
      {
        slug: "grand-prix-of-aragon-2026-motogp-2026",
        series: { slug: "motogp" },
        circuit: { name: "MotorLand Aragón", country: "Spain" }
      },
      [
        { slug: "grand-prix-of-aragon-2026-motogp-2026", seriesSlug: "motogp" },
        { slug: "grand-prix-of-aragon-2027-motogp-2027", seriesSlug: "motogp" }
      ]
    )
    expect(photo?.src).toBe("/images/race-cards/motorland-motogp.webp")
  })

  it("does not borrow a photograph filed for a race at another circuit", () => {
    // The 2027 Australian round is filed with an Adelaide photograph; this
    // race is at Phillip Island and is not in the same-circuit list for it.
    const photo = completedRaceHeroPhoto(
      {
        slug: "grand-prix-of-australia-2026-motogp-2026",
        series: { slug: "motogp" },
        circuit: {
          name: "Phillip Island Grand Prix Circuit",
          country: "Australia"
        }
      },
      [
        {
          slug: "grand-prix-of-australia-2026-motogp-2026",
          seriesSlug: "motogp"
        }
      ]
    )
    expect(photo?.src).not.toContain("adelaide")
    expect(photo?.circuitSlug).toBe("phillip-island-grand-prix-circuit")
  })

  it("does not borrow a photograph of another series' cars", () => {
    const photo = completedRaceHeroPhoto(
      {
        slug: "some-race-2026-wec-2026",
        series: { slug: "wec" },
        circuit: {
          name: "A Circuit With No Guide Photograph",
          country: "Italy"
        }
      },
      [
        { slug: "some-race-2026-wec-2026", seriesSlug: "wec" },
        { slug: "australian-grand-prix-2026-f1-2026", seriesSlug: "f1" }
      ]
    )
    expect(photo).toBeNull()
  })

  it("uses the circuit guide's hero photograph with its credit", () => {
    const photo = completedRaceHeroPhoto(
      {
        slug: "6-hours-of-imola-2026-wec-2026",
        series: { slug: "wec" },
        circuit: { name: "Autodromo Enzo e Dino Ferrari", country: "Italy" }
      },
      []
    )
    expect(photo?.src).toBe(
      "/images/circuits/autodromo-enzo-e-dino-ferrari/photo-hero-1800.webp"
    )
    expect(photo?.commonsUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//)
    expect(photo?.licence).toBeTruthy()
  })

  it("keeps the circuit drawing rather than a photograph that names no venue", () => {
    expect(
      completedRaceHeroPhoto(
        {
          slug: "sanya-e-prix-2026-formula-e-2026",
          series: { slug: "formula-e" },
          circuit: {
            name: "Sanya Street Circuit (Haitang Bay Circuit)",
            country: "China"
          }
        },
        []
      )
    ).toBeNull()
  })

  it("uses an IndyCar venue photograph for an IndyCar race", () => {
    const photo = completedRaceHeroPhoto(
      {
        slug: "xpel-grand-prix-at-road-america-2026-indycar-2026",
        series: { slug: "indycar" },
        circuit: { name: "Road America", country: "United States" }
      },
      []
    )
    expect(photo?.src).toContain("road-america")
  })

  it("never returns a photograph without a credit or the generic placeholder", () => {
    const cases = [
      [
        "grand-prix-of-aragon-2026-motogp-2026",
        "motogp",
        "MotorLand Aragón",
        "Spain"
      ],
      [
        "sanya-e-prix-2026-formula-e-2026",
        "formula-e",
        "Sanya Street Circuit",
        "China"
      ],
      [
        "xpel-grand-prix-at-road-america-2026-indycar-2026",
        "indycar",
        "Road America",
        "United States"
      ],
      [
        "totalenergies-6-hours-of-spa-francorchamps-2026-wec-2026",
        "wec",
        "Circuit de Spa-Francorchamps",
        "Belgium"
      ]
    ] as const
    for (const [slug, series, circuit, country] of cases) {
      const photo = completedRaceHeroPhoto(
        { slug, series: { slug: series }, circuit: { name: circuit, country } },
        [
          { slug, seriesSlug: series },
          { slug: slug.replace("2026", "2027"), seriesSlug: series }
        ]
      )
      if (!photo) continue
      expect(isMissingRaceImage(photo.src), slug).toBe(false)
      expect(photo.author.trim(), slug).not.toBe("")
      expect(photo.licence.trim(), slug).not.toBe("")
      expect(photo.commonsUrl, slug).toMatch(/^https:\/\//)
      expect(photo.alt.trim(), slug).not.toBe("")
    }
  })

  it("uses the circuit's own guide photograph in France, Qatar and Bahrain too, with its free licence", () => {
    for (const [name, country] of [
      ["Lusail International Circuit", "Qatar"],
      ["Bahrain International Circuit", "Bahrain"],
      ["Circuit de la Sarthe", "France"]
    ] as const) {
      const photo = completedRaceHeroPhoto(
        {
          slug: "some-race-2026-wec-2026",
          series: { slug: "wec" },
          circuit: { name, country }
        },
        []
      )
      if (!photo) continue
      expect(photo.circuitSlug, name).toBe(slugify(name))
      expect(photo.licence, name).toMatch(/^(CC|Public domain)/)
    }
  })

  it("always shows the race's own circuit: the photo's circuit slug equals the race's", () => {
    const circuits = [
      ["Autodromo Enzo e Dino Ferrari", "wec"],
      ["Petronas Sepang International Circuit", "f1"],
      ["Jeddah Corniche Circuit", "formula-e"],
      ["Circuit of the Americas", "wec"],
      ["Lusail International Circuit", "wec"],
      ["Road America", "indycar"],
      ["MotorLand Aragón", "motogp"],
      ["Tempelhof Airport Street Circuit", "formula-e"],
      ...Object.keys(INDYCAR_VENUE_PHOTOS).map(
        slug => [slug.replace(/-/g, " "), "indycar"] as const
      )
    ] as const
    const refs = RACE_CARD_PHOTOS.flatMap(photo =>
      photo.races.map(race => ({
        slug: race.slug,
        seriesSlug: race.slug.replace(
          /^.*-(f1|motogp|wec|indycar|formula-e)-20\d\d$/,
          "$1"
        )
      }))
    )
    let checked = 0
    for (const [name, series] of circuits) {
      const photo = completedRaceHeroPhoto(
        {
          slug: `x-2026-${series}-2026`,
          series: { slug: series },
          circuit: { name, country: "United States" }
        },
        []
      )
      if (!photo) continue
      checked += 1
      expect(photo.circuitSlug, name).toBe(slugify(name))
    }
    expect(checked).toBeGreaterThan(5)
    // An edition photograph is only used when the race list puts that race at
    // this circuit.
    const aragon = completedRaceHeroPhoto(
      {
        slug: "grand-prix-of-aragon-2026-motogp-2026",
        series: { slug: "motogp" },
        circuit: { name: "MotorLand Aragón", country: "Spain" }
      },
      refs.filter(ref => ref.slug.includes("aragon"))
    )
    expect(aragon?.circuitSlug).toBe(slugify("MotorLand Aragón"))
    expect(
      completedRaceHeroPhoto(
        {
          slug: "some-race-2026-motogp-2026",
          series: { slug: "motogp" },
          circuit: {
            name: "A Circuit With No Guide Photograph",
            country: "Australia"
          }
        },
        []
      )
    ).toBeNull()
  })

  it("only returns photographs that are on the image credits page", () => {
    const credited = new Set(
      IMAGE_CREDIT_PHOTOS.map(photo => photographFileKey(photo.commonsUrl))
    )
    const circuits = [
      ["Autodromo Enzo e Dino Ferrari", "Italy", "wec"],
      ["Petronas Sepang International Circuit", "Malaysia", "f1"],
      ["Jeddah Corniche Circuit", "Saudi Arabia", "formula-e"],
      ["Circuit of the Americas", "United States", "wec"],
      ["Sanya Street Circuit", "China", "formula-e"],
      ...Object.keys(INDYCAR_VENUE_PHOTOS).map(
        slug => [slug.replace(/-/g, " "), "United States", "indycar"] as const
      )
    ] as const
    const refs = RACE_CARD_PHOTOS.flatMap(photo =>
      photo.races.map(race => ({
        slug: race.slug,
        seriesSlug: race.slug.replace(
          /^.*-(f1|motogp|wec|indycar|formula-e)-20\d\d$/,
          "$1"
        )
      }))
    )
    for (const [name, country, series] of circuits) {
      for (const ref of [[], refs] as const) {
        const photo = completedRaceHeroPhoto(
          {
            slug: `x-2026-${series}-2026`,
            series: { slug: series },
            circuit: { name, country }
          },
          ref
        )
        if (!photo) continue
        expect(credited.has(photographFileKey(photo.commonsUrl)), name).toBe(
          true
        )
      }
    }
  })
})
