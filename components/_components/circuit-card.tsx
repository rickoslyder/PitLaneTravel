"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import { raceCardImage } from "@/lib/race-series-image"
import { RaceWithCircuitAndSeries } from "@/types/database"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import "@/styles/prose.css"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { raceDescriptionForDisplay } from "@/lib/race-description"
import { raceTrackMap, type RaceTrackMap } from "@/lib/race-track-map"

interface CircuitCardProps {
  race: RaceWithCircuitAndSeries
  historyHref?: string | null
}

/** The dialog contents, with the licence credit under an outline. */
export function TrackMapDialogBody({
  circuitName,
  diagram
}: {
  circuitName: string | null | undefined
  diagram: RaceTrackMap
}) {
  const alt = `${circuitName} track layout`
  return (
    <>
      <DialogHeader>
        <DialogTitle>{circuitName} Track Map</DialogTitle>
        <DialogDescription>
          {diagram.kind === "licensed"
            ? "Circuit layout"
            : "Circuit layout and key features"}
        </DialogDescription>
      </DialogHeader>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg">
        {diagram.kind === "licensed" ? (
          <TrackMapArt src={diagram.map.src} alt={alt} />
        ) : (
          <Image
            src={diagram.src}
            alt={alt}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 80vw"
          />
        )}
      </div>
      {diagram.kind === "licensed" ? (
        <TrackMapCredit map={diagram.map} />
      ) : null}
    </>
  )
}

export function CircuitCard({ race, historyHref }: CircuitCardProps) {
  const image = raceCardImage(race)
  const diagram = raceTrackMap({
    seriesSlug: race.series?.slug,
    circuitName: race.circuit?.name,
    storedUrl: race.circuit?.track_map_url
  })
  const description = raceDescriptionForDisplay(race.slug, race.description)
  return (
    <Card className="overflow-hidden">
      <div className="relative h-64 w-full overflow-hidden">
        <RaceCircuitImage
          src={image.src}
          alt={image.alt}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority={false}
          credit={image.credit}
          fallback={image.fallback}
        />
      </div>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl">{race.circuit?.name}</CardTitle>
          {diagram ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  View Track Map
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <TrackMapDialogBody
                  circuitName={race.circuit?.name}
                  diagram={diagram}
                />
              </DialogContent>
            </Dialog>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        <div
          id={`${race.id}-description`}
          className="prose prose-sm dark:prose-invert mb-4"
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={demotedMarkdownHeadings}
          >
            {description || `Experience the thrill of the ${race.name}.`}
          </ReactMarkdown>
        </div>
        <Button asChild className="w-full">
          <Link href={`/races/${race.slug}`}>
            Plan Your {race.circuit?.name} Trip
          </Link>
        </Button>
        {historyHref ? (
          <Button asChild className="mt-2 w-full" variant="outline">
            <Link href={historyHref}>View Full Circuit History</Link>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}
