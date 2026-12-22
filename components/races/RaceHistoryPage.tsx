"use client"

import { RaceWithDetails } from "@/types/race"
import { SelectRaceHistory } from "@/db/schema/race-history-schema"
import { buildRaceHistoryHeading } from "@/lib/race-page-metadata"
import { Button } from "@/components/ui/button"
import { PageIntro } from "@/components/design/page-intro"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import { HistoryTableScroll } from "@/components/races/history/history-table-scroll"
import { rehypeTableSectionTitles } from "@/components/guides/guide-markdown"
import { regionLabelForTable } from "@/lib/guide-table-scroll"
import type { Components } from "react-markdown"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import "@/styles/prose.css"

function historyMarkdownComponents(pageLabel: string): Components {
  return {
    ...demotedMarkdownHeadings,
    table: ({ children, node: _node, ...props }) => {
      // rehype stamps the heading above each table as data-region-title;
      // keep it out of the rendered <table>.
      const { "data-region-title": regionTitle, ...tableProps } =
        props as typeof props & {
          "data-region-title"?: string
        }
      const heading = String(regionTitle ?? "").trim()
      return (
        <HistoryTableScroll label={regionLabelForTable(pageLabel, heading)}>
          <table {...tableProps}>{children}</table>
        </HistoryTableScroll>
      )
    }
  }
}

interface RaceHistoryPageProps {
  race: RaceWithDetails
  history: SelectRaceHistory
  /** The circuit's photograph and facts, shown under the title. */
  venue?: ReactNode
}

export function RaceHistoryPage({
  race,
  history,
  venue = null
}: RaceHistoryPageProps) {
  return (
    <div className="w-full">
      <div className="mb-8">
        <Link href={`/races/${race.slug || race.id}`}>
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="size-4" />
            Back to Race Details
          </Button>
        </Link>
      </div>

      <div className="space-y-8">
        <PageIntro
          className="py-0"
          title={<>{race.name}: A Rich History</>}
          lede={buildRaceHistoryHeading(race.series)}
        />

        {venue}

        <div className="prose prose-gray dark:prose-invert max-w-measure">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeTableSectionTitles]}
            components={historyMarkdownComponents(race.name + " history")}
          >
            {history.fullHistory}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
