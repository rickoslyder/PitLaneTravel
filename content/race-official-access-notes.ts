export type OfficialAccessNoteLink = {
  text: string
  url: string
}

export type OfficialAccessNotePart = string | OfficialAccessNoteLink

export type OfficialAccessNoteParagraph = OfficialAccessNotePart[]

const JAPAN_GETTING_THERE: OfficialAccessNoteParagraph[] = [
  [
    "Suzuka Circuit asks visitors not to use Suzuka Circuit Ino Station, where it expects waits of over three hours, and to use Kintetsu Shiroko Station and the shuttle instead. Source: ",
    {
      text: "Suzuka Circuit, access",
      url: "https://www.suzukacircuit.jp/eng/f1/access/"
    },
    ". Checked November 29, 2026."
  ],
  [
    "For the circuit's own notes on each stand, see ",
    {
      text: "Suzuka Circuit, seat information",
      url: "https://www.suzukacircuit.jp/eng/f1/ticket/readme.html"
    },
    "."
  ]
]

const OFFICIAL_ACCESS_NOTES_BY_RACE_SLUG: Record<
  string,
  OfficialAccessNoteParagraph[]
> = {
  "japanese-grand-prix-2027-f1-2027": JAPAN_GETTING_THERE
}

export function officialAccessNoteForRaceSlug(
  slug: string | null | undefined
): OfficialAccessNoteParagraph[] | null {
  if (!slug) return null
  return OFFICIAL_ACCESS_NOTES_BY_RACE_SLUG[slug] ?? null
}
