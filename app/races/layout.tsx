import { PublicShell } from "@/components/public-shell"
import { raceDisplayFont } from "@/lib/race-display-font"

export default function RacesLayout({
  children
}: {
  children: React.ReactNode
}) {
  // The listing and race pages use Archivo for their headings. The variable is
  // set here; the heading rule is applied by each page (see DisplayHeadings).
  return (
    <div className={`contents ${raceDisplayFont.variable}`}>
      <PublicShell>{children}</PublicShell>
    </div>
  )
}
