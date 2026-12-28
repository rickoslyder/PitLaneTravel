import { describe, expect, it } from "vitest"
import {
  CZECHIA_MOTOGP_2027_SLUG,
  FRANCE_MOTOGP_2027_SLUG,
  GERMANY_MOTOGP_2027_SLUG,
  NETHERLANDS_MOTOGP_2027_SLUG,
  withCheckedDescription
} from "@/lib/race-page-overrides"

const STALE_F1 =
  "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Session times have not been announced yet."
const STALE_MOTOGP =
  "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. Session times have not been announced yet."

const F1_DESCRIPTIONS: Record<string, string> = {
  "bahrain-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 15:00, qualifying at 19:00 and the race at 18:00, local time.",
  "saudi-arabian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 20:00 and the race at 21:00, local time.",
  "australian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "japanese-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 11:00, qualifying at 15:00 and the race at 15:00, local time.",
  "chinese-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "miami-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 16:00, local time.",
  "canadian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "monaco-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "portuguese-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "british-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "austrian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "belgian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "hungarian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "italian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "spanish-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "azerbaijan-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "turkish-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time. The race is subject to FIA circuit approval.",
  "singapore-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 21:00 and the race at 20:00, local time.",
  "united-states-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "mexico-city-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 15:00 and the race at 14:00, local time.",
  "brazilian-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 11:00, qualifying at 15:00 and the race at 14:00, local time.",
  "las-vegas-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 20:00 and the race at 20:00, local time.",
  "qatar-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 17:00, qualifying at 21:00 and the race at 19:00, local time.",
  "abu-dhabi-grand-prix-2027-f1-2027":
    "Dates are from the confirmed 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 14:00, qualifying at 18:00 and the race at 17:00, local time."
}

const MOTOGP_DESCRIPTIONS: Record<string, string> = {
  "grand-prix-of-aragon-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-argentina-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ. The race is subject to circuit approval.",
  "grand-prix-of-australia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ. The race is subject to circuit approval.",
  "grand-prix-of-austria-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-brazil-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-catalunya-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-great-britain-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-indonesia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-italy-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-japan-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-malaysia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-portugal-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-qatar-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-spain-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-thailand-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-the-united-states-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ. The race is subject to a final contract.",
  "grand-prix-of-valencia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ."
}

const STALE_SENTENCE =
  /Session times have not been announced|not been published/

describe("2027 F1 and MotoGP checked race descriptions", () => {
  it("replaces each stored 2027 F1 description with the checked text", () => {
    expect(Object.keys(F1_DESCRIPTIONS)).toHaveLength(24)
    for (const [slug, expected] of Object.entries(F1_DESCRIPTIONS)) {
      const race = withCheckedDescription({ slug, description: STALE_F1 })
      expect(race.description, slug).toBe(expected)
    }
  })

  it("replaces each stored 2027 MotoGP description with the checked text", () => {
    expect(Object.keys(MOTOGP_DESCRIPTIONS)).toHaveLength(18)
    for (const [slug, expected] of Object.entries(MOTOGP_DESCRIPTIONS)) {
      const race = withCheckedDescription({ slug, description: STALE_MOTOGP })
      expect(race.description, slug).toBe(expected)
    }
  })

  it("keeps the existing repo-override MotoGP descriptions and their links", () => {
    const existing: Array<[string, RegExp]> = [
      [
        CZECHIA_MOTOGP_2027_SLUG,
        /\[official MotoGP calendar\]\(https:\/\/www\.motogp\.com\/en\/calendar\/2027\)/
      ],
      [
        FRANCE_MOTOGP_2027_SLUG,
        /\[organiser's ticket site\]\(https:\/\/www\.gpfrancemoto\.com\/en\/offers\)/
      ],
      [
        NETHERLANDS_MOTOGP_2027_SLUG,
        /\[official MotoGP calendar\]\(https:\/\/www\.motogp\.com\/en\/calendar\/2027\)/
      ],
      [
        GERMANY_MOTOGP_2027_SLUG,
        /\[official MotoGP calendar\]\(https:\/\/www\.motogp\.com\/en\/calendar\/2027\)/
      ]
    ]
    for (const [slug, link] of existing) {
      const result = withCheckedDescription({ slug, description: STALE_MOTOGP })
      expect(result.description, slug).toBeTruthy()
      expect(result.description, slug).toMatch(link)
      expect(result.description, slug).not.toMatch(STALE_SENTENCE)
    }
    expect(Object.keys(MOTOGP_DESCRIPTIONS)).not.toContain(
      CZECHIA_MOTOGP_2027_SLUG
    )
    expect(Object.keys(MOTOGP_DESCRIPTIONS)).not.toContain(
      FRANCE_MOTOGP_2027_SLUG
    )
    expect(Object.keys(MOTOGP_DESCRIPTIONS)).not.toContain(
      GERMANY_MOTOGP_2027_SLUG
    )
    expect(Object.keys(MOTOGP_DESCRIPTIONS)).not.toContain(
      NETHERLANDS_MOTOGP_2027_SLUG
    )
  })

  it("has no stale session-times sentence in any of the 46 descriptions", () => {
    for (const [slug, description] of [
      ...Object.entries(F1_DESCRIPTIONS),
      ...Object.entries(MOTOGP_DESCRIPTIONS)
    ]) {
      expect(description, slug).not.toMatch(STALE_SENTENCE)
    }
  })

  it("opens every F1 description with the confirmed calendar and keeps the FIA note on Türkiye", () => {
    for (const [slug, description] of Object.entries(F1_DESCRIPTIONS)) {
      expect(
        description.startsWith(
          "Dates are from the confirmed 2027 Formula 1 calendar"
        ),
        slug
      ).toBe(true)
    }
    expect(F1_DESCRIPTIONS["turkish-grand-prix-2027-f1-2027"]).toContain(
      "The race is subject to FIA circuit approval."
    )
  })

  it("keeps the approval and contract notes on Argentina, Australia and the United States", () => {
    expect(
      MOTOGP_DESCRIPTIONS["grand-prix-of-argentina-2027-motogp-2027"]
    ).toContain("The race is subject to circuit approval.")
    expect(
      MOTOGP_DESCRIPTIONS["grand-prix-of-australia-2027-motogp-2027"]
    ).toContain("The race is subject to circuit approval.")
    expect(
      MOTOGP_DESCRIPTIONS["grand-prix-of-the-united-states-2027-motogp-2027"]
    ).toContain("The race is subject to a final contract.")
  })

  it("returns a race outside these slugs unchanged", () => {
    const race = { slug: "some-other-race-2027-f1-2027", description: STALE_F1 }
    expect(withCheckedDescription(race)).toBe(race)
  })
})
