import type { IndyCarSources as IndyCarSourcesData } from "@/content/indycar-venues/types"
import { INDYCAR_CIRCUIT_ANCHOR, indyCarSectionId } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"

const LINK = "underline underline-offset-4"

/** The pages behind a guide, as a list under the intro line. */
export function IndyCarSourceList({
  sources
}: {
  sources: IndyCarSourcesData
}) {
  return (
    <div className="max-w-[70ch] space-y-3">
      <p className="break-words">{sources.intro}</p>
      <ul className="list-disc space-y-2 break-words pl-5">
        {sources.items.map((item, itemIndex) => (
          <li key={`${item.publisher}-${itemIndex}`}>
            <span className="font-medium">{item.publisher}</span>:{" "}
            {item.text.map((segment, index) =>
              typeof segment === "string" ? (
                segment
              ) : (
                <a
                  key={index}
                  href={segment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  {segment.text}
                </a>
              )
            )}
          </li>
        ))}
      </ul>
      {sources.notes?.map(note => (
        <p key={note} className="text-muted-foreground break-words text-sm">
          {note}
        </p>
      ))}
    </div>
  )
}

/** The pages behind a guide, collapsed by default. */
export function IndyCarSources({
  sources,
  anchorPrefix = INDYCAR_CIRCUIT_ANCHOR,
  labelPrefixId
}: {
  sources: IndyCarSourcesData
  anchorPrefix?: string
  labelPrefixId?: string
}) {
  if (sources.items.length === 0) return null
  return (
    <IndyCarSection
      id={indyCarSectionId(anchorPrefix, "sources")}
      title="Sources"
      labelPrefixId={labelPrefixId}
    >
      <details data-indycar-sources="">
        <summary className="min-h-11 cursor-pointer py-2 font-medium">
          Show sources ({sources.items.length})
        </summary>
        <div className="pt-2">
          <IndyCarSourceList sources={sources} />
        </div>
      </details>
    </IndyCarSection>
  )
}
