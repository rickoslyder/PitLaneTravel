import type { ApiDeps } from "@/lib/api/v1/endpoint"

/**
 * The real readers. Each is imported only when first used, so an answer built
 * from repository files never loads the database client.
 */
export const apiDeps: ApiDeps = {
  async getWeatherStore() {
    return (await import("@/lib/companion/live-feeds")).cachedWeatherStore
  },
  async getFxStore() {
    return (await import("@/lib/companion/live-feeds")).cachedFxStore
  },
  async lookupRaceId(slug) {
    const { getRaceBySlugAction } = await import("@/actions/db/races-actions")
    const result = await getRaceBySlugAction(slug)
    return result.isSuccess && result.data ? result.data.id : null
  },
  async findGrandstandCircuit(slug) {
    const { findGrandstandGuide, loadGrandstandGuideCircuits } = await import(
      "@/lib/grandstand-guides"
    )
    return findGrandstandGuide(await loadGrandstandGuideCircuits(), slug)
  }
}
