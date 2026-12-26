import type { ReactNode } from "react"
import { RaceGuideSection } from "@/components/races/guide/race-guide-section"

/**
 * The "Race weekend essentials" section of the race page. It only frames the
 * server-rendered companion body passed in, so it adds nothing to the page's
 * script weight.
 */
export function RaceEssentialsSection({
  children,
  className
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <RaceGuideSection
      id="essentials"
      title="Race weekend essentials"
      lead="Power, weather, money, phone signal and what goes in the bag. Every fact shows when it was last checked."
      className={className}
    >
      {children}
    </RaceGuideSection>
  )
}
