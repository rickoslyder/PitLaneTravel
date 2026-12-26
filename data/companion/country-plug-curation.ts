import type { PlugLetter } from "@/lib/companion/plug-guidance"
import type { Source } from "@/lib/companion/provenance"
import {
  THAI_TISI_TIS_166_NOTICE,
  THAI_TIS_166_2549_TEXT
} from "@/data/companion/sources"

/**
 * Plug letters that official sources add to what `world-plugs.csv` lists.
 * The CSV is a mirror and stays untouched. Each addition names the source
 * that supports it, and a test fails if one is redundant or unsourced.
 */
export type PlugCuration = {
  code: string
  add_plug_types: PlugLetter[]
  note: string
  sources: Source[]
}

export const plugCurations: readonly PlugCuration[] = [
  {
    code: "TH",
    add_plug_types: ["O"],
    note: "Thailand's own three-pin socket is Type O, defined by TIS 166-2549. The mirror lists A, B, C and F only.",
    sources: [THAI_TISI_TIS_166_NOTICE, THAI_TIS_166_2549_TEXT]
  }
]
