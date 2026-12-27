import { describe, expect, it } from "vitest"
import {
  buildRaceExperience,
  experienceSketch,
  thingsFromFanTips,
  type ExperiencePhoto,
  type ExperienceThing
} from "./race-experience"
import { fanTipsForRaceSlug } from "@/content/fan-tips"

const thing = (title: string): ExperienceThing => ({
  title,
  text: `${title} text.`
})

const photo = (src: string): ExperiencePhoto => ({
  src,
  width: 1200,
  height: 800,
  alt: "A grandstand",
  credit: "Photo: Someone, CC BY 4.0, via Wikimedia Commons",
  creditHref: "https://commons.wikimedia.org/wiki/File:X.jpg"
})

describe("experience sketch", () => {
  it("keeps at most two plain sentences", () => {
    const text =
      "Gates opened at 6 AM in 2026. By the parade laps the stands and infield hold a small city. A third sentence follows."
    expect(experienceSketch(text)).toBe(
      "Gates opened at 6 AM in 2026. By the parade laps the stands and infield hold a small city."
    )
  })

  it("keeps decimals inside their sentence", () => {
    const text =
      "The race is at the Indianapolis Motor Speedway in Indiana. It is 200 laps of a 2.5-mile (4.0 km) oval. A third sentence follows."
    expect(experienceSketch(text)).toBe(
      "The race is at the Indianapolis Motor Speedway in Indiana. It is 200 laps of a 2.5-mile (4.0 km) oval."
    )
  })

  it("refuses stock copy and very short copy", () => {
    expect(
      experienceSketch("An unforgettable weekend awaits every fan here.")
    ).toBeNull()
    expect(experienceSketch("Short.")).toBeNull()
    expect(experienceSketch(null)).toBeNull()
  })
})

describe("race experience band", () => {
  const sketch = "Gates opened at 6 AM in 2026, and the stands filled by noon."

  it("needs a sketch and three sourced things; otherwise no band", () => {
    expect(
      buildRaceExperience({
        sketch,
        things: [thing("a"), thing("b")],
        photos: []
      })
    ).toBeNull()
    expect(
      buildRaceExperience({
        sketch: null,
        things: [thing("a"), thing("b"), thing("c")],
        photos: []
      })
    ).toBeNull()
  })

  it("is the lean fallback with no photos, and never repeats the hero photo", () => {
    const things = [thing("a"), thing("b"), thing("c"), thing("d")]
    const lean = buildRaceExperience({ sketch, things, photos: [] })
    expect(lean?.photos).toEqual([])
    expect(lean?.things).toHaveLength(3)

    const withPhotos = buildRaceExperience({
      sketch,
      things,
      photos: [photo("/hero.webp"), photo("/a.webp"), photo("/b.webp")],
      heroSrcs: ["/hero.webp"]
    })
    expect(withPhotos?.photos.map(item => item.src)).toEqual([
      "/a.webp",
      "/b.webp"
    ])
  })

  it("takes its things from sourced fan-tip slots", () => {
    const box = fanTipsForRaceSlug("abu-dhabi-grand-prix-2026-f1-2026")
    const things = thingsFromFanTips(box)
    expect(things.length).toBeGreaterThan(0)
    expect(things.length).toBeLessThanOrEqual(3)
    for (const item of things) expect(item.text.length).toBeGreaterThan(0)
  })
})
