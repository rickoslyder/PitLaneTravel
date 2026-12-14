import * as React from "react"
import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
  render
} from "@react-email/components"
import { brand } from "@/config/brand"
import { NEWSLETTER_POSTAL_ADDRESS } from "@/config/newsletter"
import { formatCalendarDay } from "@/lib/format-date"
import { buildEmailLink } from "@/lib/newsletter/email-links"
import {
  CHANGE_TYPE_LABELS,
  CHANGE_TYPE_SLUGS,
  SERIES_LABELS,
  SERIES_SLUGS,
  parseTopicKey,
  type ChangeTypeSlug,
  type SeriesSlug
} from "@/lib/newsletter/topic-keys"
import { SITE_ORIGIN } from "@/lib/site-metadata"

export const DEFAULT_POSTAL_ADDRESS = NEWSLETTER_POSTAL_ADDRESS
export const DEFAULT_SENDER_NAME = brand.name
export const DEFAULT_SENDER_ADDRESS = "updates@notifications.pitlanetravel.com"
export const BRAND_MARK_URL = `${SITE_ORIGIN}/android-chrome-192x192.png`
export const BRAND_MARK_ALT = "PitLane Travel crossed checkered flags mark"

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

const DISALLOWED_PHASE1_PATH_PREFIXES = ["/updates", "/newsletter/issues"]

export const DIGEST_COLORS = {
  light: {
    canvas: "#f6f2eb",
    frame: "#fdfaf6",
    card: "#f6f2eb",
    controls: "#f3ece2",
    border: "#dfd6c7",
    secondaryBorder: "#bfb3a2",
    ink: "#1c1916",
    body: "#3a342e",
    muted: "#59544d",
    brand: "#8b5a2e",
    brandFg: "#fdfaf6"
  },
  dark: {
    canvas: "#141210",
    frame: "#1c1916",
    card: "#25211d",
    controls: "#25211d",
    border: "#3a342d",
    secondaryBorder: "#5c5349",
    ink: "#f4efe8",
    body: "#dcd4c9",
    muted: "#b9afa3",
    brand: "#d9a273",
    brandFg: "#1c1916"
  }
} as const

export interface ChipStyleToken {
  label: string
  light: { bg: string; text: string; border: string }
  dark: { bg: string; text: string; border: string }
}

export const CHANGE_TYPE_CHIP_STYLES: Record<ChangeTypeSlug, ChipStyleToken> = {
  "date-moved": {
    label: CHANGE_TYPE_LABELS["date-moved"],
    light: { bg: "#fdf1df", text: "#7c4200", border: "#e8c694" },
    dark: { bg: "#382610", text: "#f6c983", border: "#6b4a1e" }
  },
  cancelled: {
    label: CHANGE_TYPE_LABELS.cancelled,
    light: { bg: "#fdeceb", text: "#9e1c1c", border: "#ebb8b5" },
    dark: { bg: "#3a1818", text: "#f7a6a1", border: "#6e2e2b" }
  },
  "on-sale": {
    label: CHANGE_TYPE_LABELS["on-sale"],
    light: { bg: "#e9f6ee", text: "#155d30", border: "#b4dcc3" },
    dark: { bg: "#13301f", text: "#8fe0ae", border: "#275e3e" }
  },
  "sale-ending": {
    label: CHANGE_TYPE_LABELS["sale-ending"],
    light: { bg: "#fceee4", text: "#8c370b", border: "#e8bfa4" },
    dark: { bg: "#3a2114", text: "#f6b790", border: "#6e3e25" }
  },
  grandstands: {
    label: CHANGE_TYPE_LABELS.grandstands,
    light: { bg: "#f7ede1", text: "#6f4522", border: "#dec3a6" },
    dark: { bg: "#302419", text: "#e8be96", border: "#5e442c" }
  },
  transport: {
    label: CHANGE_TYPE_LABELS.transport,
    light: { bg: "#eaf2f8", text: "#1a4d73", border: "#b8d2e6" },
    dark: { bg: "#162938", text: "#9acbf0", border: "#2b506e" }
  },
  "hospitality-price": {
    label: CHANGE_TYPE_LABELS["hospitality-price"],
    light: { bg: "#f2edf7", text: "#543273", border: "#d2c2e3" },
    dark: { bg: "#2a1f36", text: "#d5b8f0", border: "#513c69" }
  }
}

export interface WeeklyDigestItem {
  id: string
  changeType: ChangeTypeSlug
  seriesKey?: SeriesSlug | `series:${SeriesSlug}` | null
  circuitKey?: string | null
  raceKey?: string | null
  headline: string
  body: string
  pagePath: string
  pageLabel: string
  officialSourceName: string
  officialSourceUrl: string
  sourceCheckedAt: Date | string
}

export interface WeeklyDigestEmailProps {
  sendDate: Date | string
  issueKey?: string
  subject?: string
  previewText?: string
  heading?: string
  intro?: string
  items: readonly WeeklyDigestItem[]
  preferencesUrl: string
  unsubscribeUrl: string
  reasonForReceiving: string
  postalAddress: string
  senderName?: string
  senderAddress?: string
  privacyPath?: string
  siteUrl?: string
}

export interface PositionedDigestItem extends WeeklyDigestItem {
  position: number
  checkedDateLabel: string
  taggedPageUrl: string
  cleanOfficialSourceUrl: string
}

export interface DigestChangeTypeGroup {
  changeType: ChangeTypeSlug
  label: string
  items: PositionedDigestItem[]
}

export interface DigestSeriesGroup {
  seriesKey: SeriesSlug | "venue"
  label: string
  changeTypes: DigestChangeTypeGroup[]
}

function toValidDate(value: Date | string, label: string): Date {
  const date = value instanceof Date ? value : new Date(value)
  if (!Number.isFinite(date.getTime())) {
    throw new RangeError(`${label} must be a valid date.`)
  }
  return date
}

export function formatDigestDate(value: Date | string): string {
  const date = toValidDate(value, "date")
  return formatCalendarDay({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate()
  })
}

function normalizeSeriesSlug(
  seriesKey: WeeklyDigestItem["seriesKey"]
): SeriesSlug | "venue" {
  if (!seriesKey) return "venue"
  const raw = seriesKey.includes(":")
    ? parseTopicKey(seriesKey)?.slug
    : seriesKey
  if (raw && (SERIES_SLUGS as readonly string[]).includes(raw)) {
    return raw as SeriesSlug
  }
  return "venue"
}

function assertAllowedPhase1Path(pagePath: string): void {
  const trimmed = pagePath.trim()
  let pathname: string
  try {
    pathname = trimmed.startsWith("/")
      ? new URL(trimmed, SITE_ORIGIN).pathname
      : new URL(trimmed).pathname
  } catch {
    throw new Error(`Invalid digest item pagePath: ${pagePath}`)
  }
  const lower = pathname.toLowerCase()
  for (const prefix of DISALLOWED_PHASE1_PATH_PREFIXES) {
    if (lower === prefix || lower.startsWith(`${prefix}/`)) {
      throw new Error(
        `Phase 1 digest items must not link to "${prefix}" (got "${pagePath}").`
      )
    }
  }
}

function normalizeOfficialSourceUrl(url: string): string {
  const trimmed = url.trim()
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    throw new Error(`Invalid officialSourceUrl: ${url}`)
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(
      `Unsupported officialSourceUrl protocol: ${parsed.protocol}`
    )
  }
  return trimmed
}

export function groupDigestItems(
  items: readonly WeeklyDigestItem[],
  sendDate: Date
): DigestSeriesGroup[] {
  const bySeries = new Map<
    SeriesSlug | "venue",
    Map<ChangeTypeSlug, WeeklyDigestItem[]>
  >()

  for (const item of items) {
    const series = normalizeSeriesSlug(item.seriesKey)
    let byType = bySeries.get(series)
    if (!byType) {
      byType = new Map()
      bySeries.set(series, byType)
    }
    const bucket = byType.get(item.changeType)
    if (bucket) {
      bucket.push(item)
    } else {
      byType.set(item.changeType, [item])
    }
  }

  const orderedSeries: Array<SeriesSlug | "venue"> = [...SERIES_SLUGS, "venue"]
  const groups: DigestSeriesGroup[] = []
  let position = 0

  for (const seriesKey of orderedSeries) {
    const byType = bySeries.get(seriesKey)
    if (!byType || byType.size === 0) continue

    const changeTypes: DigestChangeTypeGroup[] = []
    for (const changeType of CHANGE_TYPE_SLUGS) {
      const typeItems = byType.get(changeType)
      if (!typeItems || typeItems.length === 0) continue

      const positioned: PositionedDigestItem[] = typeItems.map(item => {
        position += 1
        assertAllowedPhase1Path(item.pagePath)
        return {
          ...item,
          position,
          checkedDateLabel: formatDigestDate(item.sourceCheckedAt),
          taggedPageUrl: buildEmailLink(item.pagePath, {
            kind: "weekly",
            sendDate,
            content: `item-${position}`
          }),
          cleanOfficialSourceUrl: normalizeOfficialSourceUrl(
            item.officialSourceUrl
          )
        }
      })

      changeTypes.push({
        changeType,
        label: CHANGE_TYPE_LABELS[changeType],
        items: positioned
      })
    }

    if (changeTypes.length > 0) {
      groups.push({
        seriesKey,
        label:
          seriesKey === "venue" ? "Circuit updates" : SERIES_LABELS[seriesKey],
        changeTypes
      })
    }
  }

  return groups
}

export function buildDefaultSubject(sendDate: Date): string {
  return `${brand.name} weekly roundup: ${formatDigestDate(sendDate)}`
}

function truncateAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  const budget = maxLength - 3
  const slice = text.slice(0, budget)
  const lastSpace = slice.lastIndexOf(" ")
  const cut = lastSpace > 40 ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,;:\u2013-]+$/, "").trimEnd()}...`
}

export function buildDefaultPreviewText(
  items: readonly WeeklyDigestItem[],
  sendDate: Date
): string {
  const dateLabel = formatDigestDate(sendDate)
  if (items.length === 0) {
    return `Your ${brand.name} weekly race travel roundup for ${dateLabel}.`
  }
  const grouped = groupDigestItems(items, sendDate)
  const leadItem = grouped[0]?.changeTypes[0]?.items[0] ?? items[0]
  const countLabel =
    items.length === 1
      ? "1 confirmed update"
      : `${items.length} confirmed updates`
  return truncateAtWordBoundary(
    `${countLabel} for ${dateLabel}: ${leadItem.headline}`,
    110
  )
}

function resolveDigestModel(props: WeeklyDigestEmailProps) {
  const sendDate = toValidDate(props.sendDate, "sendDate")
  const sendDateLabel = formatDigestDate(sendDate)
  const senderName = props.senderName ?? DEFAULT_SENDER_NAME
  const senderAddress = props.senderAddress ?? DEFAULT_SENDER_ADDRESS
  const siteOrigin = props.siteUrl ?? SITE_ORIGIN
  const groups = groupDigestItems(props.items, sendDate)
  const itemCount = groups.reduce(
    (sum, series) =>
      sum + series.changeTypes.reduce((s, ct) => s + ct.items.length, 0),
    0
  )

  const subject = props.subject ?? buildDefaultSubject(sendDate)
  const previewText =
    props.previewText ?? buildDefaultPreviewText(props.items, sendDate)
  const heading = props.heading ?? "Weekly race travel roundup"
  const intro =
    props.intro ??
    `Confirmed calendar, ticket and travel updates checked against official sources for the week of ${sendDateLabel}.`

  const homeUrl = buildEmailLink(siteOrigin, {
    kind: "weekly",
    sendDate,
    content: "header-home"
  })
  const privacyUrl = buildEmailLink(props.privacyPath ?? "/privacy", {
    kind: "weekly",
    sendDate,
    content: "footer-privacy"
  })
  const preferencesUrl = buildEmailLink(props.preferencesUrl, {
    kind: "weekly",
    sendDate
  })
  const unsubscribeUrl = buildEmailLink(props.unsubscribeUrl, {
    kind: "weekly",
    sendDate
  })

  const seriesCount = groups.length
  const summaryLine =
    itemCount === 0
      ? `No confirmed changes matched your topics this week (${sendDateLabel}).`
      : `${itemCount} confirmed ${itemCount === 1 ? "update" : "updates"} across ${seriesCount} ${seriesCount === 1 ? "section" : "sections"}, checked against official sources.`

  return {
    sendDate,
    sendDateLabel,
    senderName,
    senderAddress,
    subject,
    previewText,
    heading,
    intro,
    summaryLine,
    groups,
    homeUrl,
    privacyUrl,
    preferencesUrl,
    unsubscribeUrl,
    reasonForReceiving: props.reasonForReceiving,
    postalAddress: props.postalAddress
  }
}

function buildHeadCss(): string {
  const darkChipRules = CHANGE_TYPE_SLUGS.map(slug => {
    const token = CHANGE_TYPE_CHIP_STYLES[slug].dark
    return `.nl-chip-${slug} { background-color: ${token.bg} !important; color: ${token.text} !important; border-color: ${token.border} !important; }`
  }).join("\n    ")

  return [
    ":root { color-scheme: light dark; supported-color-schemes: light dark; }",
    "body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }",
    "@media (prefers-color-scheme: dark) {",
    `    .nl-canvas { background-color: ${DIGEST_COLORS.dark.canvas} !important; }`,
    `    .nl-frame { background-color: ${DIGEST_COLORS.dark.frame} !important; border-color: ${DIGEST_COLORS.dark.border} !important; }`,
    `    .nl-accent-bar { background-color: ${DIGEST_COLORS.dark.brand} !important; }`,
    `    .nl-mark-box { background-color: ${DIGEST_COLORS.light.frame} !important; border-color: ${DIGEST_COLORS.dark.border} !important; }`,
    `    .nl-divider { border-color: ${DIGEST_COLORS.dark.border} !important; }`,
    `    .nl-ink { color: ${DIGEST_COLORS.dark.ink} !important; }`,
    `    .nl-body { color: ${DIGEST_COLORS.dark.body} !important; }`,
    `    .nl-muted { color: ${DIGEST_COLORS.dark.muted} !important; }`,
    `    .nl-brand-link { color: ${DIGEST_COLORS.dark.brand} !important; }`,
    `    .nl-series-rule { border-left-color: ${DIGEST_COLORS.dark.brand} !important; }`,
    `    .nl-card { background-color: ${DIGEST_COLORS.dark.card} !important; border-color: ${DIGEST_COLORS.dark.border} !important; }`,
    `    .nl-controls { background-color: ${DIGEST_COLORS.dark.controls} !important; border-color: ${DIGEST_COLORS.dark.border} !important; }`,
    `    .nl-btn-primary { background-color: ${DIGEST_COLORS.dark.brand} !important; color: ${DIGEST_COLORS.dark.brandFg} !important; }`,
    `    .nl-btn-secondary { background-color: ${DIGEST_COLORS.dark.frame} !important; color: ${DIGEST_COLORS.dark.ink} !important; border-color: ${DIGEST_COLORS.dark.secondaryBorder} !important; }`,
    `    ${darkChipRules}`,
    "}",
    "@media only screen and (max-width: 600px) {",
    "    .nl-outer { padding: 12px 8px !important; }",
    "    .nl-pad { padding-left: 16px !important; padding-right: 16px !important; }",
    "    .nl-header-date { text-align: left !important; padding-top: 12px !important; }",
    "    .nl-stack-cell { display: block !important; width: 100% !important; }",
    "    .nl-card-pad { padding: 14px !important; }",
    "}"
  ].join("\n")
}

export function NewsletterWeeklyDigestEmail(props: WeeklyDigestEmailProps) {
  const model = resolveDigestModel(props)
  const light = DIGEST_COLORS.light

  return (
    <Html lang="en">
      <Head>
        <title>{model.subject}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <style>{buildHeadCss()}</style>
      </Head>
      <Preview>{model.previewText}</Preview>
      <Body
        className="nl-canvas nl-outer"
        style={{
          backgroundColor: light.canvas,
          color: light.ink,
          fontFamily: FONT_STACK,
          margin: "0",
          padding: "24px 12px"
        }}
      >
        <Container
          className="nl-frame"
          style={{
            maxWidth: "600px",
            width: "100%",
            margin: "0 auto",
            backgroundColor: light.frame,
            border: `1px solid ${light.border}`,
            borderRadius: "10px",
            borderCollapse: "separate",
            overflow: "hidden"
          }}
        >
          <Section
            className="nl-accent-bar"
            style={{
              backgroundColor: light.brand,
              borderRadius: "9px 9px 0 0",
              height: "4px",
              fontSize: "0",
              lineHeight: "0"
            }}
          >
            {"\u00A0"}
          </Section>

          <Section
            className="nl-pad"
            style={{
              padding: "22px 28px 18px"
            }}
          >
            <Row>
              <Column
                className="nl-stack-cell"
                style={{ verticalAlign: "middle" }}
              >
                <Link
                  href={model.homeUrl}
                  style={{
                    textDecoration: "none",
                    color: light.ink,
                    display: "inline-block"
                  }}
                >
                  <table
                    role="presentation"
                    border={0}
                    cellPadding={0}
                    cellSpacing={0}
                  >
                    <tbody>
                      <tr>
                        <td
                          style={{
                            verticalAlign: "middle",
                            paddingRight: "12px"
                          }}
                        >
                          <span
                            className="nl-mark-box"
                            style={{
                              display: "inline-block",
                              backgroundColor: light.frame,
                              border: `1px solid ${light.border}`,
                              borderRadius: "8px",
                              overflow: "hidden"
                            }}
                          >
                            <Img
                              src={BRAND_MARK_URL}
                              alt={BRAND_MARK_ALT}
                              width={40}
                              height={40}
                              style={{
                                display: "block"
                              }}
                            />
                          </span>
                        </td>
                        <td style={{ verticalAlign: "middle" }}>
                          <Text
                            className="nl-ink"
                            style={{
                              margin: "0",
                              fontSize: "17px",
                              lineHeight: "22px",
                              fontWeight: 700,
                              letterSpacing: "-0.01em",
                              color: light.ink
                            }}
                          >
                            {model.senderName}
                          </Text>
                          <Text
                            className="nl-muted"
                            style={{
                              margin: "2px 0 0",
                              fontSize: "12px",
                              lineHeight: "16px",
                              color: light.muted
                            }}
                          >
                            {brand.tagline}
                          </Text>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Link>
              </Column>
              <Column
                className="nl-stack-cell nl-header-date"
                style={{
                  verticalAlign: "middle",
                  textAlign: "right"
                }}
              >
                <Text
                  className="nl-brand-link"
                  style={{
                    margin: "0",
                    fontSize: "11px",
                    lineHeight: "16px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: light.brand
                  }}
                >
                  Weekly roundup
                </Text>
                <Text
                  className="nl-muted"
                  style={{
                    margin: "2px 0 0",
                    fontSize: "13px",
                    lineHeight: "18px",
                    color: light.muted
                  }}
                >
                  {model.sendDateLabel}
                </Text>
              </Column>
            </Row>
          </Section>

          <Section
            className="nl-pad nl-divider"
            style={{
              padding: "4px 28px 22px",
              borderBottom: `1px solid ${light.border}`
            }}
          >
            <Heading
              as="h1"
              className="nl-ink"
              style={{
                margin: "0 0 10px",
                fontSize: "24px",
                lineHeight: "30px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: light.ink
              }}
            >
              {model.heading}
            </Heading>
            <Text
              className="nl-body"
              style={{
                margin: "0 0 10px",
                fontSize: "15px",
                lineHeight: "24px",
                color: light.body
              }}
            >
              {model.intro}
            </Text>
            <Text
              className="nl-muted"
              style={{
                margin: "0",
                fontSize: "13px",
                lineHeight: "20px",
                color: light.muted
              }}
            >
              {model.summaryLine}
            </Text>
          </Section>

          {model.groups.length === 0 ? (
            <Section
              className="nl-pad"
              style={{
                padding: "24px 28px"
              }}
            >
              <Text
                className="nl-body"
                style={{
                  margin: "0",
                  fontSize: "15px",
                  lineHeight: "24px",
                  color: light.body
                }}
              >
                No confirmed calendar, ticket or travel changes matched your
                chosen topics this week.
              </Text>
            </Section>
          ) : (
            model.groups.map((seriesGroup, seriesIdx) => (
              <Section
                key={seriesGroup.seriesKey}
                className="nl-pad nl-divider"
                style={{
                  padding: "22px 28px 10px",
                  borderTop:
                    seriesIdx === 0 ? "none" : `1px solid ${light.border}`
                }}
              >
                <table
                  role="presentation"
                  width="100%"
                  border={0}
                  cellPadding={0}
                  cellSpacing={0}
                  style={{ marginBottom: "14px" }}
                >
                  <tbody>
                    <tr>
                      <td
                        className="nl-series-rule"
                        style={{
                          borderLeft: `3px solid ${light.brand}`,
                          paddingLeft: "12px"
                        }}
                      >
                        <Heading
                          as="h2"
                          className="nl-ink"
                          style={{
                            margin: "0",
                            fontSize: "19px",
                            lineHeight: "25px",
                            fontWeight: 700,
                            letterSpacing: "-0.01em",
                            color: light.ink
                          }}
                        >
                          {seriesGroup.label}
                        </Heading>
                      </td>
                    </tr>
                  </tbody>
                </table>

                {seriesGroup.changeTypes.map(typeGroup => {
                  const chipStyle =
                    CHANGE_TYPE_CHIP_STYLES[typeGroup.changeType]
                  return (
                    <Section
                      key={`${seriesGroup.seriesKey}-${typeGroup.changeType}`}
                      style={{ marginBottom: "14px" }}
                    >
                      <Heading
                        as="h3"
                        className="nl-muted"
                        style={{
                          margin: "0 0 10px",
                          fontSize: "12px",
                          lineHeight: "16px",
                          fontWeight: 700,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          color: light.muted
                        }}
                      >
                        {typeGroup.label}
                      </Heading>

                      {typeGroup.items.map(item => (
                        <table
                          key={item.id}
                          role="presentation"
                          width="100%"
                          border={0}
                          cellPadding={0}
                          cellSpacing={0}
                          className="nl-card"
                          style={{
                            backgroundColor: light.card,
                            border: `1px solid ${light.border}`,
                            borderRadius: "8px",
                            marginBottom: "12px"
                          }}
                        >
                          <tbody>
                            <tr>
                              <td
                                className="nl-card-pad"
                                style={{ padding: "16px 18px" }}
                              >
                                <span
                                  className={`nl-chip-${item.changeType}`}
                                  style={{
                                    display: "inline-block",
                                    backgroundColor: chipStyle.light.bg,
                                    color: chipStyle.light.text,
                                    border: `1px solid ${chipStyle.light.border}`,
                                    borderRadius: "999px",
                                    padding: "3px 10px",
                                    fontSize: "12px",
                                    lineHeight: "16px",
                                    fontWeight: 600
                                  }}
                                >
                                  {chipStyle.label}
                                </span>

                                <Heading
                                  as="h4"
                                  className="nl-ink"
                                  style={{
                                    margin: "10px 0 6px",
                                    fontSize: "16px",
                                    lineHeight: "22px",
                                    fontWeight: 700,
                                    color: light.ink
                                  }}
                                >
                                  {item.headline}
                                </Heading>

                                <Text
                                  className="nl-body"
                                  style={{
                                    margin: "0 0 10px",
                                    fontSize: "15px",
                                    lineHeight: "23px",
                                    color: light.body
                                  }}
                                >
                                  {item.body}
                                </Text>

                                <Text
                                  className="nl-muted"
                                  style={{
                                    margin: "0 0 6px",
                                    fontSize: "13px",
                                    lineHeight: "20px",
                                    color: light.muted
                                  }}
                                >
                                  {`Checked ${item.checkedDateLabel} · `}
                                  <Link
                                    href={item.cleanOfficialSourceUrl}
                                    className="nl-brand-link"
                                    style={{
                                      color: light.brand,
                                      textDecoration: "underline"
                                    }}
                                  >
                                    {item.officialSourceName}
                                  </Link>
                                </Text>

                                <Link
                                  href={item.taggedPageUrl}
                                  className="nl-brand-link"
                                  style={{
                                    display: "inline-block",
                                    padding: "10px 0",
                                    fontSize: "14px",
                                    lineHeight: "24px",
                                    fontWeight: 600,
                                    color: light.brand,
                                    textDecoration: "underline"
                                  }}
                                >
                                  {`${item.pageLabel} →`}
                                </Link>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      ))}
                    </Section>
                  )
                })}
              </Section>
            ))
          )}

          <Section
            className="nl-pad nl-controls nl-divider"
            style={{
              backgroundColor: light.controls,
              borderTop: `1px solid ${light.border}`,
              borderBottom: `1px solid ${light.border}`,
              padding: "20px 28px"
            }}
          >
            <Text
              className="nl-ink"
              style={{
                margin: "0 0 12px",
                fontSize: "14px",
                lineHeight: "20px",
                fontWeight: 600,
                color: light.ink
              }}
            >
              Choose which series, circuits and change types you follow.
            </Text>
            <Text
              style={{
                margin: "0",
                fontSize: "14px",
                lineHeight: "20px"
              }}
            >
              <Link
                href={model.preferencesUrl}
                className="nl-btn-primary"
                style={{
                  display: "inline-block",
                  backgroundColor: light.brand,
                  color: light.brandFg,
                  borderRadius: "6px",
                  padding: "12px 18px",
                  marginRight: "10px",
                  marginBottom: "6px",
                  fontSize: "14px",
                  lineHeight: "20px",
                  fontWeight: 600,
                  textDecoration: "none"
                }}
              >
                Update your preferences
              </Link>{" "}
              <Link
                href={model.unsubscribeUrl}
                className="nl-btn-secondary"
                style={{
                  display: "inline-block",
                  backgroundColor: light.frame,
                  color: light.ink,
                  border: `1px solid ${light.secondaryBorder}`,
                  borderRadius: "6px",
                  padding: "11px 16px",
                  marginBottom: "6px",
                  fontSize: "14px",
                  lineHeight: "20px",
                  fontWeight: 600,
                  textDecoration: "none"
                }}
              >
                Unsubscribe
              </Link>
            </Text>
          </Section>

          <Section
            className="nl-pad"
            style={{
              padding: "20px 28px 26px"
            }}
          >
            <Text
              className="nl-muted"
              style={{
                margin: "0 0 8px",
                fontSize: "13px",
                lineHeight: "20px",
                color: light.muted
              }}
            >
              {model.reasonForReceiving}
            </Text>

            <Text
              className="nl-muted"
              style={{
                margin: "0 0 10px",
                fontSize: "13px",
                lineHeight: "20px",
                color: light.muted
              }}
            >
              <Link
                href={model.preferencesUrl}
                className="nl-brand-link"
                style={{
                  display: "inline-block",
                  padding: "12px 0",
                  lineHeight: "20px",
                  color: light.brand,
                  textDecoration: "underline"
                }}
              >
                Update your preferences
              </Link>
              {" · "}
              <Link
                href={model.unsubscribeUrl}
                className="nl-brand-link"
                style={{
                  display: "inline-block",
                  padding: "12px 0",
                  lineHeight: "20px",
                  color: light.brand,
                  textDecoration: "underline"
                }}
              >
                Unsubscribe
              </Link>
              {" · "}
              <Link
                href={model.privacyUrl}
                className="nl-brand-link"
                style={{
                  display: "inline-block",
                  padding: "12px 0",
                  lineHeight: "20px",
                  color: light.brand,
                  textDecoration: "underline"
                }}
              >
                Privacy policy
              </Link>
            </Text>

            <Text
              className="nl-muted"
              style={{
                margin: "0 0 4px",
                fontSize: "12px",
                lineHeight: "18px",
                color: light.muted
              }}
            >
              {`Sent by ${model.senderName} (${model.senderAddress})`}
            </Text>
            <Text
              className="nl-muted"
              style={{
                margin: "0",
                fontSize: "12px",
                lineHeight: "18px",
                color: light.muted
              }}
            >
              {model.postalAddress.split("\n").map((line, index, lines) => (
                <React.Fragment key={`${index}-${line}`}>
                  {line}
                  {index < lines.length - 1 ? <br /> : null}
                </React.Fragment>
              ))}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export function renderWeeklyDigestText(props: WeeklyDigestEmailProps): string {
  const model = resolveDigestModel(props)
  const lines: string[] = [
    `${model.senderName} — Weekly roundup (${model.sendDateLabel})`,
    model.homeUrl,
    "",
    model.heading,
    model.intro,
    model.summaryLine
  ]

  if (model.groups.length === 0) {
    lines.push(
      "",
      "No confirmed calendar, ticket or travel changes matched your chosen topics this week."
    )
  } else {
    for (const seriesGroup of model.groups) {
      lines.push(
        "",
        "=".repeat(56),
        seriesGroup.label.toUpperCase(),
        "=".repeat(56)
      )
      for (const typeGroup of seriesGroup.changeTypes) {
        lines.push("", `[${typeGroup.label}]`)
        for (const item of typeGroup.items) {
          lines.push(
            "",
            `* ${item.headline}`,
            `  ${item.body}`,
            `  Checked ${item.checkedDateLabel} — ${item.officialSourceName}: ${item.cleanOfficialSourceUrl}`,
            `  ${item.pageLabel}: ${item.taggedPageUrl}`
          )
        }
      }
    }
  }

  lines.push(
    "",
    "-".repeat(56),
    `Update your preferences: ${model.preferencesUrl}`,
    `Unsubscribe: ${model.unsubscribeUrl}`,
    `Privacy policy: ${model.privacyUrl}`,
    "",
    model.reasonForReceiving,
    `Sent by ${model.senderName} (${model.senderAddress})`,
    model.postalAddress
  )

  return lines.join("\n")
}

export async function renderWeeklyDigest(
  props: WeeklyDigestEmailProps
): Promise<{
  subject: string
  previewText: string
  html: string
  text: string
}> {
  const model = resolveDigestModel(props)
  const html = await render(<NewsletterWeeklyDigestEmail {...props} />)
  const text = renderWeeklyDigestText(props)
  return {
    subject: model.subject,
    previewText: model.previewText,
    html,
    text
  }
}

export default NewsletterWeeklyDigestEmail
