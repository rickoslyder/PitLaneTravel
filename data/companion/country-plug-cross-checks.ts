import type { PlugLetter } from "@/lib/companion/plug-guidance"

/**
 * What the U.S. Commerce Department's Electric Current Abroad tables (2002
 * edition, archived) list for each race-hosting country: the union of plug
 * letters across the rows for that country, and the frequencies. It is an
 * independent official reading used to cross-check the curated records. A
 * note is required wherever the two differ.
 */
export type PlugCrossCheck = {
  code: string
  plug_types: PlugLetter[]
  frequency_hz: Array<50 | 60>
  note?: string
}

export const plugCrossChecks: readonly PlugCrossCheck[] = [
  {
    code: "AE",
    plug_types: ["C", "D", "G"],
    frequency_hz: [50]
  },
  {
    code: "AR",
    plug_types: ["C", "I"],
    frequency_hz: [50]
  },
  {
    code: "AT",
    plug_types: ["C", "F"],
    frequency_hz: [50]
  },
  {
    code: "AU",
    plug_types: ["I"],
    frequency_hz: [50]
  },
  {
    code: "AZ",
    plug_types: ["C"],
    frequency_hz: [50],
    note: "The curated record also lists Type F. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "BE",
    plug_types: ["C", "E"],
    frequency_hz: [50]
  },
  {
    code: "BH",
    plug_types: ["G"],
    frequency_hz: [50]
  },
  {
    code: "BR",
    plug_types: ["A", "B", "C"],
    frequency_hz: [50, 60],
    note: "The 2002 table also lists Types A and B; the curated record also lists Type N; the frequencies differ. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "CA",
    plug_types: ["B"],
    frequency_hz: [60],
    note: "The curated record also lists Type A. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "CN",
    plug_types: ["C", "D", "G", "H"],
    frequency_hz: [50],
    note: "The 2002 table also lists Types D, G and H; the curated record also lists Types A and I. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "CZ",
    plug_types: ["C", "E"],
    frequency_hz: [50]
  },
  {
    code: "DE",
    plug_types: ["F"],
    frequency_hz: [50],
    note: "The curated record also lists Type C. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "ES",
    plug_types: ["C", "F"],
    frequency_hz: [50]
  },
  {
    code: "FR",
    plug_types: ["E"],
    frequency_hz: [50],
    note: "The curated record also lists Type C. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "GB",
    plug_types: ["C", "G"],
    frequency_hz: [50],
    note: "The 2002 table also lists Type C. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "HU",
    plug_types: ["C", "F"],
    frequency_hz: [50]
  },
  {
    code: "ID",
    plug_types: ["C", "E", "F", "G"],
    frequency_hz: [50],
    note: "The 2002 table also lists Types E and G. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "IT",
    plug_types: ["L"],
    frequency_hz: [50],
    note: "The curated record also lists Types C and F. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "JP",
    plug_types: ["A", "B", "I"],
    frequency_hz: [50, 60],
    note: "The 2002 table also lists Type I. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "MC",
    plug_types: ["C", "D", "E", "F"],
    frequency_hz: [50]
  },
  {
    code: "MX",
    plug_types: ["A", "B"],
    frequency_hz: [60]
  },
  {
    code: "MY",
    plug_types: ["G"],
    frequency_hz: [50],
    note: "The curated record also lists Types A, C and M. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "NL",
    plug_types: ["C", "F"],
    frequency_hz: [50]
  },
  {
    code: "PT",
    plug_types: ["C", "F"],
    frequency_hz: [50]
  },
  {
    code: "QA",
    plug_types: ["D", "G"],
    frequency_hz: [50]
  },
  {
    code: "SA",
    plug_types: ["A", "B", "F", "G"],
    frequency_hz: [60],
    note: "The 2002 table also lists Types A, B and F. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "SG",
    plug_types: ["D", "G"],
    frequency_hz: [50],
    note: "The 2002 table also lists Type D; the curated record also lists Types C and M. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "TH",
    plug_types: ["A", "B", "C", "E", "F"],
    frequency_hz: [50],
    note: "The 2002 table also lists Type E; the curated record also lists Type O. The table is a 2002 edition, so a newer socket standard may explain the difference."
  },
  {
    code: "TR",
    plug_types: ["C", "F"],
    frequency_hz: [50]
  },
  {
    code: "US",
    plug_types: ["A", "B"],
    frequency_hz: [60]
  }
]
