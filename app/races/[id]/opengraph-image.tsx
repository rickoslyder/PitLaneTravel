import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import {
  getRaceByIdAction,
  getRaceBySlugAction
} from "@/actions/db/races-actions"
import { raceHeroOutline } from "@/lib/race-hero-outline"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { withPublicRaceName } from "@/lib/race-page-overrides"
import {
  FALLBACK_OUTLINE,
  SHARE_CARD_BRAND_DOMAIN,
  SHARE_CARD_COLOURS,
  SHARE_CARD_SIZE,
  shareCardCopy,
  trackOutlinePaths
} from "@/lib/race-share-card"
import { seriesDisplayName } from "@/lib/series"

export const runtime = "nodejs"
export const revalidate = 3600
export const size = SHARE_CARD_SIZE
export const contentType = "image/png"
export const alt = "PitLane Travel race guide"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const { ink: INK, copper: COPPER, paper: PAPER } = SHARE_CARD_COLOURS

/**
 * The card fonts ship with the route (see next.config.mjs) and are read from
 * disk. Fetching a file URL fails in the Node runtime.
 */
async function font(file: string): Promise<ArrayBuffer> {
  const bytes = await readFile(
    path.join(process.cwd(), "assets", "og-fonts", file)
  )
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer
}

async function loadRace(id: string) {
  const first = UUID_RE.test(id)
    ? await getRaceByIdAction(id)
    : await getRaceBySlugAction(id)
  if (first.isSuccess) return first.data
  const second = UUID_RE.test(id)
    ? await getRaceBySlugAction(id)
    : await getRaceByIdAction(id)
  return second.isSuccess ? second.data : null
}

async function outlineFor(circuitName: string | null | undefined) {
  const map = raceHeroOutline(circuitName)
  if (!map) return FALLBACK_OUTLINE
  try {
    // The stored drawings ship with the route (see next.config.mjs).
    const svg = await readFile(
      path.join(process.cwd(), "public", map.src),
      "utf8"
    )
    return trackOutlinePaths(svg) ?? FALLBACK_OUTLINE
  } catch {
    return FALLBACK_OUTLINE
  }
}

export default async function Image({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const row = await loadRace(id)
  const race = row ? withPublicRaceName(row) : null
  const copy = shareCardCopy({
    raceName: race?.name ?? "Race guide",
    seriesName: seriesDisplayName(race?.series),
    dateLabel: race?.date
      ? formatRaceCalendarDate(race.date, undefined, race.circuit?.timezone_id)
      : null,
    circuitName: race?.circuit?.name,
    season: race?.season
  })
  const [archivo, inter500, inter600, inter700, outline] = await Promise.all([
    font("og-Archivo-700.woff"),
    font("og-Inter-500.woff"),
    font("og-Inter-600.woff"),
    font("og-Inter-700.woff"),
    outlineFor(race?.circuit?.name)
  ])
  const [boxW, boxH] = outline.viewBox
  // The drawing sits in the right-hand part of the card, from x = 660, so it
  // never runs behind the title or the date and circuit lines.
  const drawingBox = 500
  const drawingScale = Math.min(drawingBox / boxW, drawingBox / boxH)
  const drawingWidth = Math.round(boxW * drawingScale)
  const drawingHeight = Math.round(boxH * drawingScale)

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: INK,
          color: PAPER,
          fontFamily: "Inter",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 660,
            top: 0,
            width: 540,
            height: 630,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <svg
            width={drawingWidth}
            height={drawingHeight}
            viewBox={`0 0 ${boxW} ${boxH}`}
            style={{ opacity: 0.7 }}
          >
            {outline.paths.map(d => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke={COPPER}
                strokeWidth={14}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "52px 72px 56px",
            width: "100%",
            height: "100%"
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 36,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: COPPER
              }}
            >
              {copy.eyebrow}
            </div>
            <div
              style={{
                marginTop: 24,
                width: 620,
                fontFamily: "Archivo",
                fontWeight: 700,
                fontSize: copy.titleSizePx,
                lineHeight: 1.02,
                letterSpacing: "-0.025em"
              }}
            >
              {copy.title}
            </div>
            {copy.metaLines.length > 0 ? (
              <div
                style={{
                  marginTop: 24,
                  width: 620,
                  display: "flex",
                  flexDirection: "column"
                }}
              >
                {copy.metaLines.map(line => (
                  <div
                    key={line}
                    style={{
                      fontSize: 38,
                      fontWeight: 500,
                      lineHeight: 1.25,
                      whiteSpace: "nowrap"
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                width: 220,
                height: 7,
                background: COPPER,
                marginBottom: 24
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: 38,
                fontWeight: 600
              }}
            >
              <svg width={44} height={44} viewBox="0 0 44 44">
                <path d="M6 38V6h6v32zM14 6h24l-5 8 5 8H14z" fill={COPPER} />
              </svg>
              <span style={{ marginLeft: 16 }}>{SHARE_CARD_BRAND_DOMAIN}</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...SHARE_CARD_SIZE,
      fonts: [
        { name: "Archivo", data: archivo, weight: 700, style: "normal" },
        { name: "Inter", data: inter500, weight: 500, style: "normal" },
        { name: "Inter", data: inter600, weight: 600, style: "normal" },
        { name: "Inter", data: inter700, weight: 700, style: "normal" }
      ]
    }
  )
}
