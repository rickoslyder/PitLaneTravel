import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { CIRCUIT_PHOTOS } from "@/data/circuit-photos"
import { IMAGE_CREDIT_PHOTOS, photographFileKey } from "@/lib/image-credits"

/**
 * A photograph can be filed for a circuit before that circuit's hub is
 * published. While it is, the credits page must not link the hub, which would
 * not open, and must still say where the photograph is shown.
 */

const pending = CIRCUIT_PHOTOS.filter(photo => photo.hubPending)
const listed = CIRCUIT_PHOTOS.filter(
  photo => photo.slot === "photo-hero" || photo.creditPage
)

function creditRow(photo: (typeof CIRCUIT_PHOTOS)[number]) {
  const key = photographFileKey(photo.sourcePageUrl)
  const rows = IMAGE_CREDIT_PHOTOS.filter(
    row => photographFileKey(row.commonsUrl) === key
  )
  expect(rows, `${photo.circuitSlug} ${photo.slot}`).toHaveLength(1)
  return rows[0]
}

describe("photographs filed before their circuit hub is published", () => {
  it("are used on a page that exists, so each one is still credited", () => {
    expect(pending.length).toBeGreaterThan(0)
    for (const photo of pending) {
      expect(
        photo.pages?.length,
        `${photo.circuitSlug} ${photo.slot}`
      ).toBeGreaterThan(0)
      for (const page of photo.pages ?? []) {
        expect(page.href).toMatch(/^\/guides\/[a-z0-9-]+$/)
      }
    }
  })

  it("are listed with those pages and no hub link", () => {
    for (const photo of pending) {
      const row = creditRow(photo)
      expect(row.usedOn).toEqual([...photo.pages!])
    }
  })

  it("carry the flag only while the hub has no content in the repository", () => {
    const circuits = new Set(pending.map(photo => photo.circuitSlug))
    for (const slug of circuits) {
      const hubContent = path.join(
        process.cwd(),
        "content",
        "circuit-hubs",
        `${slug}.json`
      )
      // When the hub arrives, remove `hubPending` from its photographs.
      expect(existsSync(hubContent), slug).toBe(false)
    }
  })

  it("leave every other listed photograph linked to its hub", () => {
    const others = listed.filter(photo => !photo.hubPending)
    expect(others.length).toBeGreaterThan(30)
    for (const photo of others) {
      const row = creditRow(photo)
      expect(
        row.usedOn.some(use => use.href === `/circuits/${photo.circuitSlug}`),
        `${photo.circuitSlug} ${photo.slot}`
      ).toBe(true)
    }
  })
})
