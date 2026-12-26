"use server"

import { ActionState } from "@/types"
import { loaderFailureInBuild } from "@/lib/data-loader-error"
import { CompanionFailure } from "@/lib/companion/errors"
import { getCountryPlugs } from "@/lib/companion/plugs"

/** One plug type available in a country, in the shape the trip and race pages read. */
export type CountryPlugInfo = {
  /** "Type C". */
  plugType: string
  voltage: string
  frequency: string
  /** Front-on socket diagram, served from `public/images/plugs/`. */
  imageUrl: string
  /** Socket and plug side by side. */
  pairImageUrl: string
}

/**
 * Plugs for a race's country. The country is resolved to an ISO-2 code
 * ("USA", "United States", "UAE", "UK" and "Czechia" all work) and read from
 * the curated companion plug records. The `world_plugs` table is not queried,
 * and no third-party plug images are served.
 */
export async function getPlugsByCountryAction(
  countryName: string
): Promise<ActionState<CountryPlugInfo[]>> {
  try {
    const country = getCountryPlugs(countryName)
    const voltage = country.voltage.raw.join(" / ")
    const frequency = country.frequency.raw.join(" / ")
    return {
      isSuccess: true,
      message: "Plugs retrieved successfully",
      data: country.plug_types.map(plug => ({
        plugType: `Type ${plug.letter}`,
        voltage,
        frequency,
        imageUrl: plug.diagrams.socket,
        pairImageUrl: plug.diagrams.pair
      }))
    }
  } catch (error) {
    if (
      error instanceof CompanionFailure &&
      (error.companion._tag === "CompanionUnresolvedCountryError" ||
        error.companion._tag === "CompanionNotFoundError")
    ) {
      return { isSuccess: false, message: error.companion.humanMessage }
    }
    console.error("Error getting plugs:", error)
    return loaderFailureInBuild(
      "getPlugsByCountryAction",
      error,
      "Failed to get plugs"
    )
  }
}
