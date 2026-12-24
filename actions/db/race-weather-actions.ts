"use server"

import { db } from "@/db/db"
import { raceWeatherTable } from "@/db/schema"
import {
  replaceRaceWeather,
  type RaceWeatherDay
} from "@/lib/cron/race-weather-write"
import { ActionState } from "@/types"
import { and, asc, desc, eq, gte, lte } from "drizzle-orm"
import { addDays, differenceInDays, isBefore } from "date-fns"
import { loaderFailureInBuild } from "@/lib/data-loader-error"
import {
  VISUAL_CROSSING_FETCH_TIMEOUT_MS,
  VISUAL_CROSSING_TIMELINE_URL,
  parseVisualCrossingTimeline
} from "@/lib/cron/visual-crossing"

interface WeatherResponse {
  days: RaceWeatherDay[]
}

export async function getWeatherForRaceAction(
  raceId: string,
  lat: number,
  long: number,
  startDate: Date,
  endDate: Date,
  unitGroup: "us" | "metric" = "metric"
): Promise<ActionState<WeatherResponse>> {
  try {
    const apiKey = process.env.VISUAL_CROSSING_API_KEY
    if (!apiKey) {
      throw new Error("VISUAL_CROSSING_API_KEY is not set")
    }
    const url = `${VISUAL_CROSSING_TIMELINE_URL}/${lat},${long}/${startDate.toISOString().split("T")[0]}/${endDate.toISOString().split("T")[0]}?key=${apiKey}&contentType=json&unitGroup=${unitGroup}`

    console.log("Fetching weather", { raceId, unitGroup })
    const response = await fetch(url, {
      signal: AbortSignal.timeout(VISUAL_CROSSING_FETCH_TIMEOUT_MS)
    })
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`)
    }

    const timeline = parseVisualCrossingTimeline(await response.json())
    if (!timeline) {
      throw new Error("Weather API returned no usable days")
    }
    if (timeline.skippedDays > 0) {
      console.warn("Skipped weather days with missing values", {
        raceId,
        unitGroup,
        skippedDays: timeline.skippedDays
      })
    }
    return {
      isSuccess: true,
      message: "Weather data fetched successfully",
      data: { days: timeline.days }
    }
  } catch (error) {
    console.error("Error fetching weather:", error)
    return loaderFailureInBuild(
      "getWeatherForRaceAction",
      error,
      "Failed to fetch weather data"
    )
  }
}

export async function storeRaceWeatherAction(
  raceId: string,
  weatherData: RaceWeatherDay[],
  unitGroup: "us" | "metric" = "metric"
): Promise<ActionState<void>> {
  try {
    await replaceRaceWeather(db, raceId, weatherData, unitGroup)

    return {
      isSuccess: true,
      message: "Weather data stored successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error storing weather:", error)
    return { isSuccess: false, message: "Failed to store weather data" }
  }
}

export async function getRaceWeatherAction(
  raceId: string,
  startDate: Date,
  endDate: Date,
  unitGroup: "us" | "metric" = "metric"
): Promise<ActionState<(typeof raceWeatherTable.$inferSelect)[]>> {
  try {
    console.log("Getting weather for:", {
      raceId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      unitGroup
    })

    const weather = await db
      .select()
      .from(raceWeatherTable)
      .where(
        and(
          eq(raceWeatherTable.raceId, raceId),
          eq(raceWeatherTable.unitGroup, unitGroup),
          gte(raceWeatherTable.date, startDate),
          lte(raceWeatherTable.date, endDate)
        )
      )
      .orderBy(asc(raceWeatherTable.date))

    console.log("Found weather entries:", weather.length)
    return {
      isSuccess: true,
      message: "Weather data retrieved successfully",
      data: weather
    }
  } catch (error) {
    console.error("Error getting weather:", error)
    return loaderFailureInBuild(
      "getRaceWeatherAction",
      error,
      "Failed to get weather data"
    )
  }
}

export async function shouldUpdateWeatherAction(
  raceId: string,
  raceStartDate: Date
): Promise<ActionState<boolean>> {
  try {
    // Get the most recent weather update for this race
    const [latestWeather] = await db
      .select({ updatedAt: raceWeatherTable.updatedAt })
      .from(raceWeatherTable)
      .where(eq(raceWeatherTable.raceId, raceId))
      .orderBy(desc(raceWeatherTable.updatedAt))
      .limit(1)

    // If no weather data exists, we should update
    if (!latestWeather) {
      return { isSuccess: true, message: "No weather data exists", data: true }
    }

    const now = new Date()
    const daysUntilRace = differenceInDays(raceStartDate, now)

    // Determine update frequency based on time until race
    let updateInterval: number
    if (daysUntilRace <= 3) {
      updateInterval = 1 / 24 // Every hour
    } else if (daysUntilRace <= 14) {
      updateInterval = 0.25 // Every 6 hours
    } else if (daysUntilRace <= 30) {
      updateInterval = 1 // Every day
    } else {
      return { isSuccess: true, message: "No update needed", data: false }
    }

    // If last update was more than interval ago
    if (isBefore(latestWeather.updatedAt, addDays(now, -updateInterval))) {
      return { isSuccess: true, message: "Update needed", data: true }
    }

    return { isSuccess: true, message: "No update needed", data: false }
  } catch (error) {
    console.error("Error checking weather update:", error)
    return {
      isSuccess: false,
      message: "Failed to check weather update status"
    }
  }
}
