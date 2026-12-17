import "@/app/global-styles"
import "@/styles/race-guide.css"
import { raceDisplayFont } from "@/lib/race-display-font"

export default function RaceDetailLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <div className={raceDisplayFont.variable}>{children}</div>
}
