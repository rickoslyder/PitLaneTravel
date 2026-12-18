"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { RaceWithCircuitAndSeries } from "@/types/database"
import { ChevronLeft, ChevronRight, Flag } from "lucide-react"
import Link from "next/link"
import { useState, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import {
  CoverageBadge,
  coverageBadgeHasPositive
} from "@/components/coverage/coverage-badge"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import { raceCardImage } from "@/lib/race-series-image"
import type { PublicCoverageSummary } from "@/lib/public-coverage"
import {
  UPCOMING_RACES_SSR_VISIBLE_COUNT,
  upcomingRacesNextDisabled,
  upcomingRacesNextIndex,
  upcomingRacesPrevDisabled,
  upcomingRacesPrevIndex,
  upcomingRacesVisibleCount
} from "@/components/landing/upcoming-races-visible-count"

interface UpcomingRacesProps {
  races: RaceWithCircuitAndSeries[]
  coverageByRaceId?: Record<string, PublicCoverageSummary>
  intro?: string
}

function subscribeUpcomingRacesViewport(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange)
  return () => window.removeEventListener("resize", onStoreChange)
}

function getUpcomingRacesViewportSnapshot() {
  return upcomingRacesVisibleCount(window.innerWidth)
}

function getUpcomingRacesServerSnapshot() {
  return UPCOMING_RACES_SSR_VISIBLE_COUNT
}

export function UpcomingRaces({
  races,
  coverageByRaceId,
  intro
}: UpcomingRacesProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const visibleCount = useSyncExternalStore(
    subscribeUpcomingRacesViewport,
    getUpcomingRacesViewportSnapshot,
    getUpcomingRacesServerSnapshot
  )

  const nextSlide = () => {
    setCurrentIndex(current =>
      upcomingRacesNextIndex(current, visibleCount, races.length)
    )
  }

  const prevSlide = () => {
    setCurrentIndex(current =>
      upcomingRacesPrevIndex(current, visibleCount, races.length)
    )
  }

  if (!races.length) return null

  const visibleRaces = races.slice(currentIndex, currentIndex + visibleCount)

  return (
    <section data-home-upcoming="" className="bg-background py-20">
      <div className="max-w-page px-gutter mx-auto w-full">
        <div className="text-center">
          <h2 className="mb-4 text-4xl font-bold">Upcoming Races</h2>
          <p className="text-muted-foreground mx-auto mb-12 max-w-2xl text-lg">
            {intro ?? "Upcoming events from the race calendar."}
          </p>
        </div>

        <div className="relative">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={prevSlide}
              className="absolute -left-4 top-1/2 z-10 -translate-y-1/2"
              disabled={upcomingRacesPrevDisabled(currentIndex)}
              aria-label="Show previous races"
            >
              <ChevronLeft className="size-6" />
            </Button>

            <div className="mx-auto grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {visibleRaces.map((race, index) => {
                const image = raceCardImage(race)
                const coverage = coverageByRaceId?.[race.id]
                return (
                  <div
                    key={race.id}
                    className={cn(
                      "lg:col-span-1",
                      // On lg screens, if this is the 4th item, hide it
                      index === 3 && "lg:hidden 2xl:block"
                    )}
                  >
                    <Card
                      data-race-card=""
                      className="group h-full overflow-hidden"
                    >
                      <div className="relative aspect-[16/9]">
                        <RaceCircuitImage
                          src={image.src}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 1536px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                          quality={65}
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          credit={image.credit}
                          fallback={image.fallback}
                        />
                      </div>
                      <CardContent className="p-4">
                        <h3 className="mb-2 text-xl font-semibold">
                          {race.name}
                        </h3>
                        {coverage && coverageBadgeHasPositive(coverage) ? (
                          <div className="mb-2">
                            <CoverageBadge
                              summary={coverage}
                              compact
                              positiveOnly
                            />
                          </div>
                        ) : null}
                        <p className="text-muted-foreground mb-2">
                          {race.circuit?.location}
                        </p>
                        <p className="text-sm">
                          {formatRaceCalendarDate(
                            race.date,
                            {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                              year: "numeric"
                            },
                            race.circuit?.timezone_id
                          )}
                        </p>
                      </CardContent>
                      <CardFooter className="p-4 pt-0">
                        <Button asChild className="w-full" variant="outline">
                          <Link href={`/races/${race.slug || race.id}`}>
                            <Flag className="mr-2 size-4" />
                            View Race Details
                          </Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  </div>
                )
              })}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={nextSlide}
              className="absolute -right-4 top-1/2 z-10 -translate-y-1/2"
              aria-label="Show next races"
              disabled={upcomingRacesNextDisabled(
                currentIndex,
                visibleCount,
                races.length
              )}
            >
              <ChevronRight className="size-6" />
            </Button>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Button asChild>
            <Link href="/races">View All Races</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
