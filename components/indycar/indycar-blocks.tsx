import type {
  IndyCarBlock,
  IndyCarLedText,
  IndyCarListItem,
  IndyCarContentSection,
  IndyCarParagraph,
  IndyCarTable
} from "@/content/indycar-venues/types"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { indyCarSectionId } from "./indycar-format"
import { IndyCarFanTips } from "./indycar-fan-tips"
import { IndyCarSection, SourceLink } from "./indycar-section"
import { IndyCarPendingNote } from "./indycar-states"
import { IndyCarText } from "./indycar-text"
import { IndyCarScheduleDays } from "./indycar-weekend-schedule"
import { IndyCarWhereToWatch } from "./indycar-where-to-watch"
import "@/styles/indycar-venue.css"

/** "Lead: text", with the lead in bold. */
export function IndyCarLedText({ item }: { item: IndyCarLedText }) {
  return (
    <>
      <strong>{item.lead}</strong> <IndyCarText text={item.text} />
    </>
  )
}

function isLed(paragraph: IndyCarParagraph): paragraph is IndyCarLedText {
  return typeof paragraph !== "string" && !Array.isArray(paragraph)
}

function ListItem({ item }: { item: IndyCarListItem }) {
  if (typeof item === "string") return item
  if (Array.isArray(item)) return <IndyCarText text={item} />
  return <IndyCarLedText item={item} />
}

/** A paragraph that only says what is missing reads as a pending note. */
function isGap(paragraph: IndyCarParagraph): boolean {
  return typeof paragraph === "string" && paragraph.startsWith("Not listed yet")
}

export function IndyCarParagraphs({
  paragraphs
}: {
  paragraphs: readonly IndyCarParagraph[]
}) {
  return (
    <div className="max-w-[70ch] space-y-3">
      {paragraphs.map((paragraph, index) =>
        isGap(paragraph) ? (
          <IndyCarPendingNote key={index}>
            {paragraph as string}
          </IndyCarPendingNote>
        ) : (
          <p key={index} className="break-words">
            {isLed(paragraph) ? (
              <IndyCarLedText item={paragraph} />
            ) : (
              <IndyCarText text={paragraph} />
            )}
          </p>
        )
      )}
    </div>
  )
}

/** List items in view before "Show all N items". */
const VISIBLE_LIST_ITEMS = 5

function List({
  items,
  title
}: {
  items: readonly IndyCarListItem[]
  title?: string
}) {
  const shown = items.slice(0, VISIBLE_LIST_ITEMS)
  const rest = items.slice(VISIBLE_LIST_ITEMS)
  const bullets = (entries: readonly IndyCarListItem[], offset: number) => (
    <ul className="list-disc space-y-2 break-words pl-5">
      {entries.map((item, index) => (
        <li key={offset + index}>
          <ListItem item={item} />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="max-w-[70ch] space-y-2">
      {title ? <p className="font-medium">{title}</p> : null}
      {bullets(shown, 0)}
      {rest.length > 0 ? (
        <MoreDisclosure
          label={title ? title.toLowerCase().replace(/[:.]$/, "") : "items"}
          count={items.length}
          name="list-items"
        >
          {bullets(rest, VISIBLE_LIST_ITEMS)}
        </MoreDisclosure>
      ) : null}
    </div>
  )
}

function Table({ table, caption }: { table: IndyCarTable; caption: string }) {
  return (
    <div
      data-indycar-table=""
      className="bg-card min-w-0 overflow-hidden rounded-lg border"
    >
      <table role="table" className="indycar-rt w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        {table.columns ? (
          <thead role="rowgroup" className="bg-muted/50">
            <tr role="row">
              {table.columns.map((column, index) => (
                <th
                  role="columnheader"
                  key={index}
                  scope="col"
                  className="px-3 py-2 text-left font-medium"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody role="rowgroup">
          {table.rows.map((row, rowIndex) => (
            <tr role="row" key={rowIndex} className="border-t">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th
                    role="rowheader"
                    key={cellIndex}
                    scope="row"
                    className="break-words px-3 py-2 text-left align-top font-medium"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    role="cell"
                    key={cellIndex}
                    data-l={table.columns?.[cellIndex]}
                    className="break-words px-3 py-2 align-top"
                  >
                    {cell}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A section's parts, in reading order. */
export function IndyCarBlocks({
  blocks,
  caption = "IndyCar",
  raceDays
}: {
  blocks: readonly IndyCarBlock[]
  /** Names the tables of these blocks. */
  caption?: string
  /** Marks these schedule days as race days. */
  raceDays?: readonly string[] | null
}) {
  // The first table of a section stays in view; the others (a table for each
  // sales window or day) are closed, each with its row count.
  let tablesSeen = 0
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${Object.keys(block)[0]}-${index}`
        if ("paragraphs" in block) {
          return <IndyCarParagraphs key={key} paragraphs={block.paragraphs} />
        }
        if ("list" in block) {
          return (
            <List key={key} items={block.list.items} title={block.list.title} />
          )
        }
        if ("table" in block) {
          tablesSeen += 1
          if (tablesSeen === 1) {
            return <Table key={key} table={block.table} caption={caption} />
          }
          return (
            <MoreDisclosure
              key={key}
              label="rows"
              summary={`Show the table: ${block.table.rows.length} rows${block.table.columns ? `, ${block.table.columns.slice(0, 3).join(", ")}` : ""}`}
              name="table"
            >
              <Table table={block.table} caption={caption} />
            </MoreDisclosure>
          )
        }
        if ("days" in block) {
          return (
            <IndyCarScheduleDays
              key={key}
              days={block.days}
              raceDays={raceDays}
            />
          )
        }
        if ("stands" in block) {
          return <IndyCarWhereToWatch key={key} stands={block.stands} />
        }
        if ("tips" in block) {
          return <IndyCarFanTips key={key} tips={block.tips} />
        }
        return null
      })}
    </>
  )
}

/** A titled section under `anchorPrefix`, with its source page when it has one. */
export function IndyCarGuideSection({
  section,
  anchorPrefix,
  labelPrefixId
}: {
  section: IndyCarContentSection
  anchorPrefix: string
  labelPrefixId?: string
}) {
  return (
    <IndyCarSection
      id={indyCarSectionId(anchorPrefix, section.key)}
      title={section.title}
      labelPrefixId={labelPrefixId}
    >
      <IndyCarBlocks blocks={section.blocks} caption={section.title} />
      {section.sourceUrl ? <SourceLink href={section.sourceUrl} /> : null}
    </IndyCarSection>
  )
}
