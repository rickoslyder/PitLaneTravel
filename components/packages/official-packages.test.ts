import { describe, expect, it } from "vitest"
import { OFFICIAL_PACKAGE_RACES } from "@/data/official-packages"
import { extraPackageItemCount } from "@/components/packages/official-packages"

describe("extraPackageItemCount", () => {
  it("counts remaining cards and the hospitality block after the lead package", () => {
    const bahrain = OFFICIAL_PACKAGE_RACES.find(
      race => race.name === "Bahrain Grand Prix"
    )
    expect(bahrain).toBeDefined()
    // Lead Starter card stays visible; Champions Club + F1 store waitlist = 2.
    expect(extraPackageItemCount(bahrain!)).toBe(2)
  })
})
