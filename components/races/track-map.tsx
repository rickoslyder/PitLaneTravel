"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Map } from "lucide-react"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { RaceImageFallback } from "@/components/races/race-image-fallback"
import { trackMapForSlug } from "@/data/track-maps"
import { slugify } from "@/lib/series"

interface TrackMapProps {
  trackMapUrl?: string | null
  name: string
  circuitName?: string | null
}

export function TrackMap({ trackMapUrl, name, circuitName }: TrackMapProps) {
  const local = trackMapForSlug(circuitName ? slugify(circuitName) : null)
  const legacyUrl = trackMapUrl?.trim()
  if (!local && !legacyUrl) return null

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Map className="text-primary size-5" />
          <CardTitle>{name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="bg-card relative aspect-[16/9] w-full overflow-hidden rounded-lg">
          {local ? (
            <TrackMapArt src={local.src} alt={`${name} track map`} />
          ) : (
            <RaceImageFallback
              title={name}
              circuitName={circuitName ?? name}
              alt={`${name} track map`}
            />
          )}
        </div>
        {local ? <TrackMapCredit map={local} /> : null}
      </CardContent>
    </Card>
  )
}
