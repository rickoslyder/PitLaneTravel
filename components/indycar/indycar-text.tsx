import Link from "next/link"
import type {
  IndyCarSegment,
  IndyCarText
} from "@/content/indycar-venues/types"

const LINK = "underline underline-offset-4"

/** Running text with its links. Site paths open in the same tab. */
export function IndyCarText({ text }: { text: IndyCarText }) {
  const segments: readonly IndyCarSegment[] =
    typeof text === "string" ? [text] : text
  return (
    <>
      {segments.map((segment, index) => {
        if (typeof segment === "string") return segment
        if (segment.url.startsWith("/")) {
          return (
            <Link key={index} href={segment.url} className={LINK}>
              {segment.text}
            </Link>
          )
        }
        return (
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
      })}
    </>
  )
}

/** The same text without markup, for structured data. */
export function indyCarPlainText(text: IndyCarText): string {
  const segments: readonly IndyCarSegment[] =
    typeof text === "string" ? [text] : text
  return segments
    .map(segment => (typeof segment === "string" ? segment : segment.text))
    .join("")
}
