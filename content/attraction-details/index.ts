import shanghaiInternationalCircuit from "./shanghai-international-circuit.json"

/**
 * Versioned details for local attractions, one file per circuit, keyed by the
 * circuit slug and then by the local_attractions row id. Add a file and one
 * line here to cover another circuit.
 */
export const ATTRACTION_DETAIL_FILES: Record<string, RawAttractionDetailFile> =
  {
    "shanghai-international-circuit": shanghaiInternationalCircuit
  }

export interface RawAttractionDetail {
  name?: string
  address?: string | null
  metro?: { station?: string | null; lines?: string[] | null } | null
  hours_and_tickets?: string | null
  source?: { label?: string | null; url?: string | null } | null
}

export interface RawAttractionDetailFile {
  circuit_slug: string
  checked: string
  attractions: Record<string, RawAttractionDetail>
}
