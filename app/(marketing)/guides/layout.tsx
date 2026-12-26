import { raceDisplayFont } from "@/lib/race-display-font"

export default function GuidesLayout({
  children
}: {
  children: React.ReactNode
}) {
  // Guides use Archivo for their headings. The variable is set here; the
  // heading rule is applied by the guide pages (see DisplayHeadings).
  return (
    <div className={`contents ${raceDisplayFont.variable}`}>{children}</div>
  )
}
