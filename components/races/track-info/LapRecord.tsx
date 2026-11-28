import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy } from "lucide-react"
import { lapRecordForRace, type RaceLapRecordInput } from "@/lib/lap-record"

interface LapRecordProps {
  race: RaceLapRecordInput
}

export function lapRecordHasData(race: RaceLapRecordInput): boolean {
  return lapRecordForRace(race) !== null
}

export function LapRecord({ race }: LapRecordProps) {
  const record = lapRecordForRace(race)
  if (!record) return null

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-3 sm:p-4 lg:p-6">
        <CardTitle className="text-base sm:text-lg lg:text-xl">
          F1 lap record
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-3 sm:space-y-4 sm:p-4 lg:space-y-6 lg:p-6">
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
          <div className="bg-primary/10 flex size-10 items-center justify-center rounded-full sm:size-12 lg:size-16">
            <Trophy className="text-primary size-5 sm:size-6 lg:size-8" />
          </div>
          <div>
            <div className="text-base font-bold sm:text-lg lg:text-2xl">
              {record.time}
            </div>
            <div className="text-muted-foreground text-xs sm:text-sm">
              {record.driver} ({record.year})
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
