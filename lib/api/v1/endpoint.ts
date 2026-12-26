import type { z } from "zod"
import type { FxStore, WeatherStore } from "@/lib/companion/weather-fx"
import type { CircuitWithGrandstands } from "@/lib/grandstand-seed-fallback"
import type { Pagination, Provenance } from "@/lib/api/v1/schemas"

/**
 * Where an endpoint gets what is not in the repository. The routes wire the
 * real readers in `deps.ts`; tests hand in fixtures.
 */
export type ApiDeps = {
  getWeatherStore(): Promise<WeatherStore>
  getFxStore(): Promise<FxStore>
  /** The database id of a race, by its slug, or null when it has none. */
  lookupRaceId(slug: string): Promise<string | null>
  /** The circuit a grandstand guide URL resolves to, with its stands, or null. */
  findGrandstandCircuit(slug: string): Promise<CircuitWithGrandstands | null>
}

export type EndpointInput<P, Q> = {
  params: P
  query: Q
  now: Date
  deps: ApiDeps
}

export type EndpointOutput<D> = {
  data: D
  provenance: Provenance
  pagination?: Pagination
}

export type HttpMethod = "get"

/** One documented, versioned endpoint. The OpenAPI document is built from these. */
export type EndpointDef<
  P extends z.ZodTypeAny,
  Q extends z.ZodTypeAny,
  D extends z.ZodTypeAny
> = {
  operationId: string
  /** OpenAPI path, for example `/api/v1/races/{slug}`. */
  path: string
  summary: string
  description: string
  tags: string[]
  pathParams: P
  query: Q
  data: D
  /** Example request for the docs: path parameter values and a query string. */
  example: {
    params: Record<string, string>
    query: Record<string, string>
  }
  /** Extra error statuses this endpoint can answer beyond the shared ones. */
  errors: Array<
    | "race_not_found"
    | "circuit_not_found"
    | "feed_unavailable"
    | "upstream_unavailable"
  >
  run(
    input: EndpointInput<z.output<P>, z.output<Q>>
  ): Promise<EndpointOutput<z.output<D>>>
}

export type AnyEndpoint = EndpointDef<z.ZodTypeAny, z.ZodTypeAny, z.ZodTypeAny>
