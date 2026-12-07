"use client"

import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Map } from "lucide-react"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { TRACK_MAPS } from "@/data/track-maps"

interface TrackMapProps {
  trackMapUrl?: string | null
  name: string
}

export function TrackMap({ trackMapUrl, name }: TrackMapProps) {
  if (!trackMapUrl) {
    return null
  }
  const licensed = TRACK_MAPS.find(map => map.src === trackMapUrl)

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
          {licensed ? (
            <TrackMapArt src={licensed.src} alt={`${name} track map`} />
          ) : (
            <Image
              src={trackMapUrl}
              alt={`${name} track map`}
              fill
              sizes="(max-width: 768px) 100vw, 48rem"
              className="object-contain"
            />
          )}
        </div>
        {licensed ? <TrackMapCredit map={licensed} /> : null}
      </CardContent>
    </Card>
  )
}
