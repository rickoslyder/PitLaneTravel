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
  /** One station, or several when the place has more than one nearest station. */
  metro?: RawMetroStop | RawMetroStop[] | null
  hours_and_tickets?: string | null
  /** Official pages that state the facts shown; `covers` says which. */
  sources?: RawAttractionSource[] | null
}

export interface RawMetroStop {
  station?: string | null
  lines?: string[] | null
}

export interface RawAttractionSource {
  label?: string | null
  url?: string | null
  covers?: string | null
}

export interface RawAttractionDetailFile {
  circuit_slug: string
  checked: string
  attractions: Record<string, RawAttractionDetail>
}
