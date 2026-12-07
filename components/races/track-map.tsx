"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Map } from "lucide-react"
import { TrackMapVisual } from "@/components/races/track-map-visual"
import { slugify } from "@/lib/series"
import type { RaceWithDetails } from "@/types/race"

interface TrackMapProps {
  name: string
  circuitName?: string | null
  circuit?: RaceWithDetails["circuit"]
}

export function TrackMap({ name, circuitName, circuit }: TrackMapProps) {
  const slug = circuitName ? slugify(circuitName) : null

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Map className="text-primary size-5" />
          <CardTitle>{name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <TrackMapVisual slug={slug} circuit={circuit} />
      </CardContent>
    </Card>
  )
}
