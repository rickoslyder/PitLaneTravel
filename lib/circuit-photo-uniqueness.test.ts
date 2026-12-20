import { describe, expect, it } from "vitest"
import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  type CircuitPhoto
} from "@/data/circuit-photos"
import {
  INDYCAR_VENUE_PHOTOS,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import {
  NASCAR_HUB_HERO_PHOTO,
  NASCAR_VENUE_PHOTOS
} from "@/data/nascar/venue-photos"
import { photographFileKey } from "@/lib/image-credits"

/**
 * A photograph belongs to one circuit. The same source file, or the same image
 * file on this site, is never filed for a second circuit, so no circuit page
 * or race page can open with a picture of somewhere else.
 */

/** The files an `srcSet` serves, without their widths. */
function srcSetFiles(srcSet: string | undefined): string[] {
  return (srcSet ?? "")
    .split(",")
    .map(part => part.trim().split(/\s+/)[0])
    .filter(Boolean)
}

function sourcesOf(photo: CircuitPhoto): {
  key: string
  files: string[]
} {
  return {
    key: photographFileKey(photo.sourcePageUrl),
    files: [
      ...photo.sizes.map(size => circuitPhotoSrc(photo, size.width)),
      ...(photo.mobile
        ? [`/images/circuits/${photo.circuitSlug}/${photo.mobile.file}`]
        : [])
    ]
  }
}

function sourcesOfIndyCarPhoto(photo: IndyCarPhotoImage): {
  key: string
  files: string[]
} {
  return {
    key: photographFileKey(photo.commonsUrl),
    files: [photo.src, ...srcSetFiles(photo.srcSet)]
  }
}

/** Which circuits each source file and each image file is filed for. */
function owners(): {
  bySource: Map<string, Set<string>>
  byFile: Map<string, Set<string>>
} {
  const bySource = new Map<string, Set<string>>()
  const byFile = new Map<string, Set<string>>()
  const note = (map: Map<string, Set<string>>, item: string, slug: string) => {
    const slugs = map.get(item) ?? new Set<string>()
    slugs.add(slug)
    map.set(item, slugs)
  }

  for (const photo of CIRCUIT_PHOTOS) {
    const { key, files } = sourcesOf(photo)
    note(bySource, key, photo.circuitSlug)
    for (const file of files) note(byFile, file, photo.circuitSlug)
  }
  for (const [slug, set] of Object.entries(INDYCAR_VENUE_PHOTOS)) {
    for (const photo of Object.values(set)) {
      if (!photo) continue
      const { key, files } = sourcesOfIndyCarPhoto(photo)
      note(bySource, key, slug)
      for (const file of files) note(byFile, file, slug)
    }
  }
  const nascar: [string, IndyCarPhotoImage][] = [
    ...Object.entries(NASCAR_VENUE_PHOTOS),
    ["daytona-international-speedway", NASCAR_HUB_HERO_PHOTO]
  ]
  for (const [slug, photo] of nascar) {
    const { key, files } = sourcesOfIndyCarPhoto(photo)
    note(bySource, key, slug)
    for (const file of files) note(byFile, file, slug)
  }
  return { bySource, byFile }
}

function filedForMoreThanOneCircuit(map: Map<string, Set<string>>): string[] {
  return [...map]
    .filter(([, slugs]) => slugs.size > 1)
    .map(([item, slugs]) => `${item} is filed for ${[...slugs].join(", ")}`)
}

describe("circuit photographs", () => {
  const { bySource, byFile } = owners()

  it("files each source photograph under one circuit only", () => {
    expect(filedForMoreThanOneCircuit(bySource)).toEqual([])
  })

  it("serves each image file for one circuit only", () => {
    expect(filedForMoreThanOneCircuit(byFile)).toEqual([])
  })

  it("writes a licence check date as a real yyyy-mm-dd day", () => {
    const checked = CIRCUIT_PHOTOS.filter(photo => photo.licenceCheckedOn)
    expect(checked.length).toBeGreaterThan(0)
    for (const photo of checked) {
      const day = photo.licenceCheckedOn!
      expect(day, `${photo.circuitSlug} ${photo.slot}`).toMatch(
        /^\d{4}-\d{2}-\d{2}$/
      )
      expect(
        new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10),
        `${photo.circuitSlug} ${photo.slot}`
      ).toBe(day)
    }
  })
})
