import { RaceWithDetails } from "@/types/race"
import { SelectRaceHistory } from "@/db/schema/race-history-schema"
import {
  TrackOverview,
  trackOverviewHasData
} from "../track-info/TrackOverview"
import { LapRecord, lapRecordHasData } from "../track-info/LapRecord"
import { CircuitHistory } from "../history/CircuitHistory"
import { TrackMap } from "../track-map"
import { trackMapForSlug } from "@/data/track-maps"
import { slugify } from "@/lib/series"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { withGreatBritainEPrixAlias } from "@/config/formula-e-london"
import "@/styles/prose.css"

interface RaceInfoTabProps {
  race: RaceWithDetails
  history?: SelectRaceHistory
}

export function raceInfoTabHasData(
  race: RaceWithDetails,
  history?: SelectRaceHistory
): boolean {
  const description = withGreatBritainEPrixAlias(
    race.slug,
    race.description?.trim()
  )
  const circuitName = race.circuit?.name
  return Boolean(
    description ||
      trackOverviewHasData(race.circuit?.details) ||
      lapRecordHasData(race) ||
      race.circuit?.track_map_url ||
      (circuitName && trackMapForSlug(slugify(circuitName))) ||
      history
  )
}

export function RaceInfoTab({ race, history }: RaceInfoTabProps) {
  const baseDescription = race.description?.trim()
  const description = withGreatBritainEPrixAlias(race.slug, baseDescription)
  const showCircuit =
    trackOverviewHasData(race.circuit?.details) || lapRecordHasData(race)
  const circuitName = race.circuit?.name ?? null
  const localMap = trackMapForSlug(circuitName ? slugify(circuitName) : null)
  const trackMapUrl = race.circuit?.track_map_url
  const showTrackMap = Boolean(localMap || trackMapUrl?.trim())

  return (
    <div className="space-y-6 overflow-hidden sm:space-y-8">
      <div className="prose prose-base prose-gray dark:prose-invert max-w-none">
        {description && (
          <>
            <h2 className="text-h2 font-bold">About the Race</h2>
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="text-base">
                <ReactMarkdown
                  className="prose-p:break-words prose-base prose-gray dark:prose-invert max-w-measure"
                  remarkPlugins={[remarkGfm]}
                  components={demotedMarkdownHeadings}
                >
                  {description}
                </ReactMarkdown>
              </div>
            </div>
          </>
        )}

        {showCircuit && race.circuit && (
          <>
            <h2 className="text-h2 mt-8 font-bold">Circuit Information</h2>
            <div className="not-prose -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <TrackOverview circuit={race.circuit} />
                <LapRecord race={race} />
              </div>
            </div>
          </>
        )}

        {showTrackMap && (
          <>
            <h2 className="text-h2 mt-8 font-bold">Track Map</h2>
            <div className="not-prose -mx-4 sm:mx-0">
              <TrackMap
                trackMapUrl={trackMapUrl}
                circuitName={circuitName}
                name={race.circuit?.name || race.name}
              />
            </div>
          </>
        )}

        {history && (
          <>
            <h2 className="text-h2 mt-8 font-bold">Circuit History</h2>
            <div className="not-prose -mx-4 sm:mx-0">
              <CircuitHistory
                history={history}
                raceId={race.id}
                raceSlug={race.slug || undefined}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
