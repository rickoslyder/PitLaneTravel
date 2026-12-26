import "@/app/global-styles"
import { PublicShell } from "@/components/public-shell"
import { raceDisplayFont } from "@/lib/race-display-font"

export default function CircuitsLayout({
  children
}: {
  children: React.ReactNode
}) {
  // The circuit page uses Archivo for its headings. The variable is set here;
  // the heading rule is applied by the page (see DisplayHeadings).
  return (
    <div className={`contents ${raceDisplayFont.variable}`}>
      <PublicShell>{children}</PublicShell>
    </div>
  )
}
