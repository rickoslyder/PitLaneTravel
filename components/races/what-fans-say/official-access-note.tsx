import type { ReactNode } from "react"
import type { OfficialAccessNoteParagraph } from "@/content/race-official-access-notes"

const LINK = "underline underline-offset-4"

export function OfficialAccessNote({
  paragraphs
}: {
  paragraphs: OfficialAccessNoteParagraph[]
}) {
  return (
    <div data-official-access-note="" className="mt-4 space-y-2">
      {paragraphs.map((parts, index) => (
        <p key={index} className="text-base">
          {parts.map(
            (part, partIndex): ReactNode =>
              typeof part === "string" ? (
                part
              ) : (
                <a
                  key={partIndex}
                  href={part.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  {part.text}
                </a>
              )
          )}
        </p>
      ))}
    </div>
  )
}
