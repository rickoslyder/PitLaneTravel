"use client"

import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Map } from "lucide-react"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { TrackMapFacts } from "@/components/races/track-map-facts"
import { raceTrackMap } from "@/lib/race-track-map"
import { slugify } from "@/lib/series"
import type { RaceWithDetails } from "@/types/race"

interface TrackMapProps {
  trackMapUrl?: string | null
  name: string
  circuitName?: string | null
  circuit?: RaceWithDetails["circuit"]
  seriesSlug: string | null | undefined
}

export function TrackMap({
  trackMapUrl,
  name,
  circuitName,
  circuit,
  seriesSlug
}: TrackMapProps) {
  const diagram = raceTrackMap({
    seriesSlug,
    circuitName,
    storedUrl: trackMapUrl
  })
  const alt = `${name} track map`

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Map className="text-primary size-5" />
          <CardTitle>{name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {diagram ? (
          <>
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
              {diagram.kind === "licensed" ? (
                <TrackMapArt src={diagram.map.src} alt={alt} />
              ) : (
                <Image
                  src={diagram.src}
                  alt={alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 48rem"
                  className="object-contain"
                />
              )}
            </div>
            {diagram.kind === "licensed" ? (
              <TrackMapCredit map={diagram.map} />
            ) : null}
          </>
        ) : (
          <TrackMapFacts
            slug={circuitName ? slugify(circuitName) : null}
            circuit={circuit}
          />
        )}
      </CardContent>
    </Card>
  )
}
