"use client"

import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Map } from "lucide-react"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { raceTrackMap } from "@/lib/race-track-map"

interface TrackMapProps {
  trackMapUrl?: string | null
  name: string
  circuitName?: string | null
  seriesSlug: string | null | undefined
}

export function TrackMap({
  trackMapUrl,
  name,
  circuitName,
  seriesSlug
}: TrackMapProps) {
  const diagram = raceTrackMap({
    seriesSlug,
    circuitName,
    storedUrl: trackMapUrl
  })
  if (!diagram) {
    return null
  }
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
      </CardContent>
    </Card>
  )
}
