import Link from "next/link"
import {
  BAHRAIN_IN_MALAYSIA_2026_SLUG,
  BAHRAIN_SAKHIR_2026_SLUG
} from "@/lib/race-page-overrides"

const F1_SOURCE = "https://www.formula1.com/en/racing/2026/bahrain"
const LINK = "underline underline-offset-4"

/** Links the two 2026 Bahrain Grand Prix pages to each other. */
export function RaceCrossNote({ slug }: { slug: string | null | undefined }) {
  const sakhir = slug === BAHRAIN_SAKHIR_2026_SLUG
  if (!sakhir && slug !== BAHRAIN_IN_MALAYSIA_2026_SLUG) return null

  return (
    <div className="max-w-page px-gutter mx-auto w-full pt-6">
      <p className="rounded-lg border p-4 text-sm" data-race-cross-note="">
        {sakhir ? (
          <Link
            href={`/races/${BAHRAIN_IN_MALAYSIA_2026_SLUG}`}
            className={`${LINK} font-medium`}
          >
            Moved to Sepang, Malaysia, October 2–4
          </Link>
        ) : (
          <>
            This race ran at Sepang on October 2–4, 2026, in place of the April
            date in Bahrain.{" "}
            <Link href={`/races/${BAHRAIN_SAKHIR_2026_SLUG}`} className={LINK}>
              See the original Sakhir date
            </Link>
          </>
        )}
        . Source:{" "}
        <a
          href={F1_SOURCE}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          formula1.com
        </a>
        .
      </p>
    </div>
  )
}
