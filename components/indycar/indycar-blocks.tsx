import type {
  IndyCarBlock,
  IndyCarLedText,
  IndyCarListItem,
  IndyCarContentSection,
  IndyCarParagraph,
  IndyCarTable
} from "@/content/indycar-venues/types"
import { indyCarSectionId } from "./indycar-format"
import { IndyCarFanTips } from "./indycar-fan-tips"
import { IndyCarSection, SourceLink } from "./indycar-section"
import { IndyCarText } from "./indycar-text"
import { IndyCarScheduleDays } from "./indycar-weekend-schedule"
import { IndyCarWhereToWatch } from "./indycar-where-to-watch"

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

function Paragraphs({ paragraphs }: { paragraphs: IndyCarParagraph[] }) {
  return (
    <div className="max-w-[70ch] space-y-3">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="break-words">
          {isLed(paragraph) ? (
            <IndyCarLedText item={paragraph} />
          ) : (
            <IndyCarText text={paragraph} />
          )}
        </p>
      ))}
    </div>
  )
}

function List({
  items,
  title
}: {
  items: readonly IndyCarListItem[]
  title?: string
}) {
  return (
    <div className="max-w-[70ch] space-y-2">
      {title ? <p className="font-medium">{title}</p> : null}
      <ul className="list-disc space-y-2 break-words pl-5">
        {items.map((item, index) => (
          <li key={index}>
            <ListItem item={item} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Table({ table }: { table: IndyCarTable }) {
  return (
    <div
      data-indycar-table=""
      className="max-w-[70ch] overflow-x-auto rounded-lg border"
    >
      <table className="w-full text-sm">
        {table.columns ? (
          <thead className="bg-muted/50">
            <tr>
              {table.columns.map((column, index) => (
                <th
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
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th
                    key={cellIndex}
                    scope="row"
                    className="px-3 py-2 text-left align-top font-medium"
                  >
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex} className="px-3 py-2 align-top">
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
export function IndyCarBlocks({ blocks }: { blocks: readonly IndyCarBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${Object.keys(block)[0]}-${index}`
        if ("paragraphs" in block) {
          return <Paragraphs key={key} paragraphs={block.paragraphs} />
        }
        if ("list" in block) {
          return (
            <List key={key} items={block.list.items} title={block.list.title} />
          )
        }
        if ("table" in block) {
          return <Table key={key} table={block.table} />
        }
        if ("days" in block) {
          return <IndyCarScheduleDays key={key} days={block.days} />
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
  anchorPrefix
}: {
  section: IndyCarContentSection
  anchorPrefix: string
}) {
  return (
    <IndyCarSection
      id={indyCarSectionId(anchorPrefix, section.key)}
      title={section.title}
    >
      <IndyCarBlocks blocks={section.blocks} />
      {section.sourceUrl ? <SourceLink href={section.sourceUrl} /> : null}
    </IndyCarSection>
  )
}
