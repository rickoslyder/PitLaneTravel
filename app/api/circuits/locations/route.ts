import { db } from "@/db/db"
import { circuitLocationsTable } from "@/db/schema"
import { AuthError, requireAdmin } from "@/lib/auth"
import {
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import { NextResponse } from "next/server"
import { z } from "zod"

const optionalText = (max: number) =>
  z.string().trim().min(1).max(max).nullish()

const locationSchema = z.object({
  circuitId: z.string().uuid(),
  type: z.enum([
    "circuit",
    "city_center",
    "parking",
    "fan_zone",
    "transport_hub",
    "airport"
  ]),
  name: z.string().trim().min(1).max(200),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  distanceFromCircuit: z.coerce.number().min(0).max(100000).nullish(),
  placeId: optionalText(300),
  airportCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{3,4}$/)
    .nullish(),
  transferTime: optionalText(100)
})

export async function POST(request: Request) {
  try {
    await requireAdmin()
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      )
    }
    console.error("Error authorising circuit location request:", error)
    return NextResponse.json(
      { error: "Failed to add circuit location" },
      { status: 500 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = locationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid circuit location",
        fields: parsed.error.issues.map(issue => issue.path.join("."))
      },
      { status: 400 }
    )
  }
  const data = parsed.data

  try {
    const [newLocation] = await db
      .insert(circuitLocationsTable)
      .values({
        circuitId: data.circuitId,
        type: data.type,
        name: data.name,
        latitude: data.latitude.toString(),
        longitude: data.longitude.toString(),
        distanceFromCircuit: data.distanceFromCircuit?.toString(),
        placeId: data.placeId ?? undefined,
        airportCode: data.airportCode?.toUpperCase(),
        transferTime: data.transferTime ?? undefined
      })
      .returning()

    revalidatePublicTags(
      PUBLIC_CACHE_TAGS.circuitTravel,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.sitemap
    )
    revalidatePublicPaths("/sitemap.xml")

    return NextResponse.json({
      success: true,
      message: "Location added successfully",
      data: newLocation
    })
  } catch (error) {
    console.error("Error adding circuit location:", error)
    return NextResponse.json(
      { error: "Failed to add circuit location" },
      { status: 500 }
    )
  }
}
