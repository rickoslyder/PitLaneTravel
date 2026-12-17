import { Metadata } from "next"
import { getRacesAction } from "@/actions/db/races-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { RaceCompare } from "@/components/races/race-compare"
import { RaceTrail } from "@/components/races/race-trail"
import { raceCompareTrail } from "@/lib/race-trail"

/**
 * With no races picked the page is an empty tool, so search engines are asked
 * not to index it. Links on it are still followed.
 */
export const revalidate = 3600

export const metadata: Metadata = {
  title: "Compare Race Weekends | PitLane Travel",
  description:
    "Compare race weekends side by side — dates, circuits, countries and series — to decide which trip to book across F1, MotoGP, Formula E, IndyCar, NASCAR Cup Series and WEC.",
  robots: { index: false, follow: true }
}

export default async function CompareRacesPage() {
  const { data: races } = await getRacesAction({ excludeCancelled: true })

  return (
    <PageContainer className="pb-section space-y-6">
      <RaceTrail items={raceCompareTrail} />
      <PageIntro
        title="Compare Race Weekends"
        lede="Pick two or three races to compare side by side and decide where to go."
      />
      <RaceCompare races={races ?? []} />
    </PageContainer>
  )
}
