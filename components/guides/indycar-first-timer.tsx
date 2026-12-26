/**
 * Template for the Indianapolis 500 first-timer guide: a four-step layout of
 * the guide file's own sections. Any section this layout does not place is
 * still printed, at the end, so copy can never drop off the page.
 */

import { GuideFanReports } from "@/components/guides/guide-fan-reports"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"
import type { GuideHeroModel } from "@/components/guides/guide-hero"
import { IndycarGuideHero } from "@/components/guides/indycar-guide-hero"
import {
  IndycarPrintButton,
  IndycarStepNav,
  IndycarTodayMarker
} from "@/components/guides/indycar-guide-interactive"
import {
  GUIDE_VENUE,
  HeroTile,
  Inline,
  PhotoCreditLine,
  PhotoSlot
} from "@/components/guides/indycar-shared"
import { IndyCarPhotoCreditLine } from "@/components/indycar/indycar-photo"
import { IndyCarVenueArt } from "@/components/indycar/indycar-venue-art"
import { PendingNote } from "@/components/guides/indycar-status"
import {
  IMS_MAP_NARROW,
  IMS_MAP_WIDE
} from "@/data/guides/indianapolis-motor-speedway-map"
import { INDY_500_FIRST_TIMER_FACTS } from "@/data/guides/indianapolis-500-2027-first-timer-guide-facts"
import { INDY_500_FIRST_TIMER_FAN_REPORTS } from "@/data/guides/indianapolis-500-2027-first-timer-guide-fan-reports"
import {
  INDY_500_BUY_TIMELINE,
  INDY_500_MAP_KEY,
  INDY_500_MAY_DAYS,
  INDY_500_MAY_EVENTS,
  type Indy500MayEventKind
} from "@/data/guides/indianapolis-500-2027-first-timer-guide-visuals"
import { INDY_500_FIRST_TIMER_PHOTOS } from "@/data/guides/indycar-guide-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { resolveGuideFacts } from "@/lib/guide-facts"
import type { Guide } from "@/lib/guides"
import {
  paragraphs,
  sentences,
  splitAtHeadings,
  splitFaq,
  splitList,
  splitTable,
  splitTitledBlocks,
  type MarkdownSection,
  type TitledBlock
} from "@/lib/indycar-guide-sections"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import {
  Accessibility,
  BedDouble,
  Bike,
  Bus,
  CalendarDays,
  CarFront,
  Check,
  Clock,
  Droplet,
  Flag,
  ListChecks,
  LogOut,
  Music,
  Plane,
  Smartphone,
  SquareParking,
  Thermometer,
  Ticket,
  Trophy,
  Users,
  X,
  type LucideIcon
} from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

const RACE_PATH =
  "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027"
const FAN_REPORTS_SLOT = "{{indy-500-fan-reports}}"
const MAP_CREDIT_NOTE = "For location only. Not for navigation."

export const INDY_500_GUIDE_STEPS = [
  { id: "before-you-go", title: "Before you go", icon: ListChecks },
  { id: "race-week", title: "Race week", icon: CalendarDays },
  { id: "race-day", title: "Race day", icon: Flag },
  { id: "getting-out", title: "Getting out", icon: LogOut }
] as const

const STEP_NAV = INDY_500_GUIDE_STEPS.map(({ id, title }) => ({ id, title }))

function Md({ source }: { source: string }) {
  return source ? <GuideMarkdown source={source} /> : null
}

function Step({ index, children }: { index: number; children: ReactNode }) {
  const step = INDY_500_GUIDE_STEPS[index]
  const Icon = step.icon
  return (
    <section
      id={step.id}
      aria-labelledby={`${step.id}-heading`}
      className="icg-section"
    >
      <div className="icg-stephead">
        <span className="icg-bignum" aria-hidden="true">
          {index + 1}
        </span>
        <div>
          <p className="icg-eyebrow">
            <Icon aria-hidden="true" className="size-4" />
            Step {index + 1} of {INDY_500_GUIDE_STEPS.length}
          </p>
          <h2 id={`${step.id}-heading`} className="text-h2 font-semibold">
            {step.title}
          </h2>
        </div>
      </div>
      {children}
    </section>
  )
}

function Part({
  section,
  children
}: {
  section: MarkdownSection | undefined
  children: ReactNode
}) {
  if (!section) return null
  return (
    <div className="icg-part">
      <h3 id={section.id} className="text-h3 font-semibold">
        {section.title}
      </h3>
      {children}
    </div>
  )
}

function Card({
  title,
  icon: Icon,
  tone,
  children
}: {
  title?: string
  icon?: LucideIcon
  tone?: "warn"
  children: ReactNode
}) {
  return (
    <div className={tone === "warn" ? "icg-card icg-card-warn" : "icg-card"}>
      {title ? (
        <h4 className="icg-cardtitle">
          {Icon ? (
            <Icon aria-hidden="true" className="icg-brand size-5 shrink-0" />
          ) : null}
          {title}
        </h4>
      ) : null}
      {children}
    </div>
  )
}

function IconList({
  items,
  tone
}: {
  items: string[]
  tone: "yes" | "no" | "mixed"
}) {
  return (
    <ul className="icg-iconlist">
      {items.map(item => {
        const no =
          tone === "no" ||
          (tone === "mixed" && /^There's no |sold out/.test(item))
        const Icon = no ? X : Check
        return (
          <li key={item}>
            <Icon
              aria-hidden="true"
              className={`${no ? "icg-no" : "icg-yes"} size-4 shrink-0`}
            />
            <span>
              <Inline>{item}</Inline>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

const GLANCE_ICONS: Record<string, LucideIcon> = {
  "Race day": CalendarDays,
  Race: Flag,
  "Be at your gate": Clock,
  Allow: Clock,
  Start: Clock,
  "Cheapest race-day entry": Ticket,
  "Reserved seats": Ticket,
  Children: Users,
  Parking: SquareParking
}

function AtAGlance({ section }: { section: MarkdownSection | undefined }) {
  if (!section) return null
  const table = splitTable(section.body)
  return (
    <section aria-labelledby={section.id} className="icg-section">
      <h2 id={section.id} className="text-h2 font-semibold">
        {section.title}
      </h2>
      <dl className="icg-tiles">
        {table.rows.map(([label, value]) => {
          const Icon = GLANCE_ICONS[label] ?? Flag
          const warn = label === "Start" || label === "Parking"
          return (
            <div
              key={label}
              className={warn ? "icg-tile icg-tile-warn" : "icg-tile"}
            >
              <dt className="icg-eyebrow">
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </dt>
              <dd>
                <Inline>{value}</Inline>
              </dd>
            </div>
          )
        })}
      </dl>
      <Md source={table.after} />
    </section>
  )
}

function share(date: string): number {
  const from = Date.parse(INDY_500_BUY_TIMELINE[0].date)
  const to = Date.parse(
    INDY_500_BUY_TIMELINE[INDY_500_BUY_TIMELINE.length - 1].date
  )
  return Math.round(((Date.parse(date) - from) / (to - from)) * 100)
}

function BuyTimeline() {
  const first = INDY_500_BUY_TIMELINE[0]
  const last = INDY_500_BUY_TIMELINE[INDY_500_BUY_TIMELINE.length - 1]
  return (
    <Card title="Buy early: prices step up twice">
      <div className="icg-timeline">
        <div className="icg-timeline-line">
          <IndycarTodayMarker start={first.date} end={last.date} />
        </div>
        <ol>
          {INDY_500_BUY_TIMELINE.map(point => (
            <li
              key={point.date}
              style={{ ["--x" as string]: `${share(point.date)}%` }}
            >
              <span className="icg-dot" aria-hidden="true" />
              <span className="text-sm font-semibold">
                {formatIsoCalendarDay(point.date)}
              </span>
              <span className="text-muted-foreground text-sm">
                {point.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  )
}

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
]

/** May 2027 starts on a Saturday. */
function mayWeeks(): number[][] {
  const lead = new Date(Date.UTC(2027, 4, 1)).getUTCDay()
  const cells = [
    ...Array<number>(lead).fill(0),
    ...Array.from({ length: 31 }, (_, index) => index + 1)
  ]
  while (cells.length % 7) cells.push(0)
  return Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7)
  )
}

function MayCalendar() {
  const kinds = Object.keys(INDY_500_MAY_EVENTS) as Indy500MayEventKind[]
  return (
    <div className="min-w-0">
      <GuideTableScroll label="Indy 500 2027 for first-timers: May calendar">
        <div className="icg-frame">
          <table className="icg-calendar">
            <caption className="sr-only">
              May 2027 at Indianapolis Motor Speedway
            </caption>
            <thead>
              <tr>
                {WEEKDAYS.map(day => (
                  <th key={day} scope="col">
                    <abbr title={day}>{day.charAt(0)}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mayWeeks().map((week, index) => (
                <tr key={index}>
                  {week.map((day, column) => {
                    const event = day ? INDY_500_MAY_DAYS[day] : undefined
                    return (
                      <td key={column} data-event={event?.kind}>
                        {day ? <span className="icg-day">{day}</span> : null}
                        {event ? (
                          <>
                            <span className="icg-code" aria-hidden="true">
                              {INDY_500_MAY_EVENTS[event.kind].code}
                            </span>
                            <span className="icg-eventname">
                              {event.label ??
                                INDY_500_MAY_EVENTS[event.kind].label}
                            </span>
                          </>
                        ) : null}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideTableScroll>
      <ul className="icg-key" aria-label="Calendar key">
        {kinds.map(kind => (
          <li key={kind}>
            <span className="icg-swatch" data-event={kind} aria-hidden="true">
              {INDY_500_MAY_EVENTS[kind].code}
            </span>
            {INDY_500_MAY_EVENTS[kind].label}: {INDY_500_MAY_EVENTS[kind].price}
          </li>
        ))}
      </ul>
    </div>
  )
}

function DayTable({ header, rows }: { header: string[]; rows: string[][] }) {
  return (
    <GuideTableScroll label="Indy 500 2027 for first-timers: Pick your day">
      <div className="icg-frame">
        <table className="icg-table icg-stack">
          <caption className="sr-only">
            Pick your day: dates, what runs and general admission price
          </caption>
          <thead>
            <tr>
              {header.map(label => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([date, ...cells]) => (
              <tr key={date}>
                <th scope="row">{date}</th>
                {cells.map((cell, index) => (
                  <td key={index} data-label={header[index + 1]}>
                    <Inline>{cell}</Inline>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GuideTableScroll>
  )
}

/** Drawn from the cooler-size fact, so editing the fact redraws it. */
function Cooler() {
  const size = INDY_500_FIRST_TIMER_FACTS["indy-500-cooler-size"]
  const match =
    /^(\d+) × (\d+) × (\d+) cm \((\d+) × (\d+) × (\d+) inches\)$/.exec(size)
  if (!match) return <p>{size}</p>
  const [, wide, deep, tall, wideIn, deepIn, tallIn] = match
  return (
    <svg
      viewBox="0 0 340 230"
      className="icg-map-svg"
      role="img"
      aria-label={`Largest cooler allowed: ${size}`}
    >
      <rect width="340" height="230" className="m-bg" />
      <g transform="translate(90,60)">
        <path d="M0,40 H150 V140 H0 Z" className="icg-cooler-front" />
        <path d="M0,40 L45,5 H195 L150,40 Z" className="icg-cooler-top" />
        <path d="M150,40 L195,5 V105 L150,140 Z" className="icg-cooler-side" />
        <text x="75" y="160" textAnchor="middle" className="m-ink">
          {wide} cm ({wideIn} in)
        </text>
        <text x="-8" y="92" textAnchor="end" className="m-ink">
          {tall} cm
        </text>
        <text x="-8" y="110" textAnchor="end" className="m-muted">
          ({tallIn} in)
        </text>
        <text x="110" y="-14" textAnchor="middle" className="m-ink">
          {deep} cm ({deepIn} in) deep
        </text>
      </g>
    </svg>
  )
}

function Weather({ section }: { section: MarkdownSection }) {
  const high = /high of ([\d.]+°C) \(([\d.]+°F)\)/.exec(section.body)
  const low = /low of ([\d.]+°C) \(([\d.]+°F)\)/.exec(section.body)
  return (
    <Card>
      {high && low ? (
        <div className="icg-weather">
          <p>
            <span className="icg-figure">{high[1]}</span>
            <span className="text-muted-foreground text-sm">
              Normal high ({high[2]})
            </span>
          </p>
          <p>
            <span className="icg-figure">{low[1]}</span>
            <span className="text-muted-foreground text-sm">
              Normal low ({low[2]})
            </span>
          </p>
          <Thermometer aria-hidden="true" className="icg-brand size-6" />
        </div>
      ) : null}
      <Md source={section.body} />
      <p className="text-sm">
        <a
          className="icg-textlink"
          href="https://www.weather.gov/media/ind/climatenormals.pdf"
        >
          National Weather Service climate normals
        </a>
      </p>
    </Card>
  )
}

function SpeedwayMap() {
  const views = [
    { map: IMS_MAP_WIDE, className: "icg-only-wide" },
    { map: IMS_MAP_NARROW, className: "icg-only-narrow" }
  ]
  return (
    <figure className="icg-mapcard">
      {views.map(({ map, className }) => (
        <div key={className} className={className}>
          {map.svg ? (
            <div dangerouslySetInnerHTML={{ __html: map.svg }} />
          ) : (
            <IndyCarVenueArt venue={GUIDE_VENUE} />
          )}
        </div>
      ))}
      <figcaption>
        <ol className="icg-legend" aria-label="Map key">
          {INDY_500_MAP_KEY.map((item, index) => (
            <li key={item.title}>
              <span className="icg-pin" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-muted-foreground text-sm">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <MapCreditLine />
      </figcaption>
    </figure>
  )
}

function MapCreditLine() {
  return (
    <p className="attribution">
      <a href="https://www.openstreetmap.org/copyright">
        © OpenStreetMap contributors
      </a>
      , <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>.{" "}
      {MAP_CREDIT_NOTE}
    </p>
  )
}

function ExitBars() {
  return (
    <Card title="After the flag">
      <div
        className="icg-exit"
        role="img"
        aria-label="Estimated timeline: return shuttles leave from 50 laps to go until two hours after the flag. Cars can be held in the lots for around two hours after the race."
      >
        <div className="icg-exit-row">
          <span className="text-sm font-semibold">Return shuttles</span>
          <span className="icg-exit-track">
            <span className="icg-exit-bar">
              50 laps to go until two hours after the flag
            </span>
          </span>
        </div>
        <div className="icg-exit-row">
          <span className="text-sm font-semibold">Cars in the lots</span>
          <span className="icg-exit-track">
            <span className="icg-exit-bar icg-exit-bar-late">
              Around two hours
            </span>
          </span>
        </div>
        <div className="icg-exit-axis">
          <span>50 to go</span>
          <span>Flag</span>
          <span>+1 hour</span>
          <span>+2 hours</span>
        </div>
      </div>
      <p className="text-muted-foreground text-sm">
        Bars are estimates, not a timetable.
      </p>
    </Card>
  )
}

const WAY_ICONS: Record<string, LucideIcon> = {
  Parking: SquareParking,
  "Race-day shuttle": Bus,
  "Rideshare and taxi": Smartphone,
  Bike
}

const TRADITION_ICONS: LucideIcon[] = [Droplet, Music, Trophy, Flag, Flag]

export function IndycarFirstTimerGuide({
  guide
}: {
  guide: Guide
  /** This template draws its own credited hero photograph. */
  hero: GuideHeroModel
}) {
  const body = resolveGuideFacts(guide.body)
    .replace(/^# .+\n+/, "")
    .replace(FAN_REPORTS_SLOT, "")
  const { intro, sections } = splitAtHeadings(body, 2)
  const left = new Map(sections.map(section => [section.title, section]))
  const take = (title: string) => {
    const section = left.get(title)
    left.delete(title)
    return section
  }

  const glance = take("At a glance")
  const days = take("Pick your day")
  const tickets = take("Tickets explained")
  const raceDay = take("Race day")
  const gettingThere = take("Getting there")
  const around = take("Getting around on race weekend")
  const stay = take("Where to stay")
  const bring = take("What to bring")
  const weather = take("Weather and heat")
  const infield = take("On the infield and in the stands")
  const accessibility = take("Accessibility")
  const traditions = take("Traditions")
  const rules = take("Rules of the road")
  const tips = take("Race-day tips")
  const faq = take("FAQ")
  const sources = take("Sources")

  const ticketBlocks = splitTitledBlocks(tickets?.body ?? "").blocks
  const isCompared = (block: TitledBlock) =>
    block.title === "Reserved seat" || block.title === "General admission"
  const isBadges = (block: TitledBlock) => /Badges/.test(block.title)
  const compared = ticketBlocks.filter(isCompared)
  const badges = ticketBlocks.find(isBadges)
  const ticketNotes = ticketBlocks.filter(
    block => !isCompared(block) && !isBadges(block)
  )
  // A closing line after the last block belongs to the section, not the card.
  const ticketClosing = ticketNotes.flatMap(block =>
    paragraphs(block.body).slice(1)
  )

  const dayTable = splitTable(days?.body ?? "")
  const aroundBlocks = splitTitledBlocks(around?.body ?? "")
  const leaving = aroundBlocks.blocks.find(
    block => block.title === "Arriving and leaving"
  )
  const areas = splitList(splitTitledBlocks(stay?.body ?? "").lead)
  const camping = splitTitledBlocks(stay?.body ?? "").blocks
  const raceDayBlocks = splitTitledBlocks(raceDay?.body ?? "").blocks
  const bringBlocks = splitTitledBlocks(bring?.body ?? "").blocks
  const allowed = splitList(
    bringBlocks.find(block => block.title === "Allowed")?.body ?? ""
  )
  const banned = splitList(
    bringBlocks.find(block => block.title === "Not allowed")?.body ?? ""
  )
  const hotDay = splitList(
    bringBlocks.find(block => block.title === "For a long, hot day")?.body ?? ""
  )
  const tipList = splitList(tips?.body ?? "")
  const traditionList = splitList(traditions?.body ?? "")
  const infieldList = splitList(infield?.body ?? "")
  const questions = splitFaq(faq?.body ?? "")
  const reentry = questions.find(item => /come back in/.test(item.question))
  const bagLine = banned.items.find(item => /bags/i.test(item))
  const photos = INDY_500_FIRST_TIMER_PHOTOS
  const { hero: heroPhoto, "hero-mobile": heroMobilePhoto } =
    INDYCAR_VENUE_PHOTOS["indianapolis-motor-speedway"] ?? {}
  const heroCopy = (
    <>
      <p className="icg-eyebrow">IndyCar guide · Indianapolis 500</p>
      <h1 className="text-h1 mt-2 font-bold">{guide.headline}</h1>
      <div className="icg-lead">
        <Md source={intro} />
      </div>
      <p className="icg-chips">
        <span className="icg-chip">
          <Clock aria-hidden="true" className="size-4" />
          {guide.readingMinutes} min read
        </span>
        <span className="icg-chip">
          <Check aria-hidden="true" className="size-4" />
          Checked {formatIsoCalendarDay(guide.updatedAt)}
        </span>
      </p>
      <p className="icg-ctas">
        <a className="icg-btn icg-btn-primary" href="#checklist">
          <ListChecks aria-hidden="true" className="size-5" />
          Get the checklist
        </a>
        <Link className="icg-btn" href={RACE_PATH}>
          <Ticket aria-hidden="true" className="size-5" />
          Race page and tickets
        </Link>
      </p>
    </>
  )

  return (
    <div className="icg">
      {heroPhoto ? (
        <IndycarGuideHero
          photo={heroPhoto}
          mobilePhoto={heroMobilePhoto ?? null}
          fallback={<HeroTile circuitType="oval">{heroCopy}</HeroTile>}
        >
          {heroCopy}
        </IndycarGuideHero>
      ) : (
        <HeroTile circuitType="oval">{heroCopy}</HeroTile>
      )}

      <IndycarStepNav steps={STEP_NAV} />
      <AtAGlance section={glance} />

      <Step index={0}>
        <Part section={tickets}>
          <div className="icg-grid icg-grid-2">
            {compared.map(block => (
              <Card key={block.title} title={block.title} icon={Ticket}>
                <IconList items={sentences(block.body)} tone="mixed" />
              </Card>
            ))}
          </div>
          <BuyTimeline />
          <div className="icg-grid icg-grid-2">
            {ticketNotes.map(block => (
              <Card key={block.title} title={block.title}>
                <Md source={paragraphs(block.body)[0] ?? ""} />
              </Card>
            ))}
          </div>
          <Md source={ticketClosing.join("\n\n")} />
        </Part>

        <Part section={gettingThere}>
          <Card>
            <Plane aria-hidden="true" className="icg-brand size-5" />
            <Md source={gettingThere?.body ?? ""} />
          </Card>
        </Part>

        <Part section={around}>
          <Md source={aroundBlocks.lead} />
          <div className="icg-grid icg-grid-2">
            {aroundBlocks.blocks
              .filter(block => block !== leaving)
              .map(block => (
                <Card
                  key={block.title}
                  title={block.title}
                  icon={WAY_ICONS[block.title]}
                  tone={block.title === "Parking" ? "warn" : undefined}
                >
                  <Md source={block.body} />
                </Card>
              ))}
          </div>
        </Part>

        <Part section={stay}>
          <Md source={areas.before} />
          <ul className="icg-grid icg-grid-3">
            {areas.items.map(item => (
              <li key={item} className="icg-card">
                <BedDouble aria-hidden="true" className="icg-brand size-5" />
                <p>
                  <Inline>{item}</Inline>
                </p>
              </li>
            ))}
          </ul>
          <Md source={areas.after} />
          {camping.map(block => (
            <Card key={block.title} title={block.title}>
              <Md source={block.body} />
            </Card>
          ))}
        </Part>

        <Part section={accessibility}>
          <Card>
            <Accessibility aria-hidden="true" className="icg-brand size-5" />
            <Md source={accessibility?.body ?? ""} />
          </Card>
        </Part>
      </Step>

      <Step index={1}>
        <Part section={days}>
          <Md source={dayTable.before} />
          <div className="icg-split">
            <MayCalendar />
            <div className="icg-stackcol">
              <PhotoSlot
                photo={photos["carb-day"]}
                ratio="16 / 9"
                className="icg-photo-small"
              />
              {badges ? (
                <Card title={badges.title}>
                  <Md source={badges.body} />
                </Card>
              ) : null}
            </div>
          </div>
          <DayTable header={dayTable.header} rows={dayTable.rows} />
          <Md source={dayTable.after} />
        </Part>
      </Step>

      <Step index={2}>
        <div className="icg-grid icg-grid-2">
          {raceDayBlocks.map(block => {
            const list = splitList(block.body)
            const past = /2026/.test(block.title)
            return (
              <div key={block.title} className="icg-stackcol">
                <div className="icg-card">
                  <h3 className="icg-cardtitle">{block.title}</h3>
                  {past ? (
                    <ol className="icg-vtl">
                      {list.items.map(item => (
                        <li key={item}>
                          <span className="icg-time">
                            {/\d{1,2}:\d{2} [AP]M/.exec(item)?.[0] ?? "2026"}
                            <span className="icg-year">2026</span>
                          </span>
                          <span>
                            <Inline>{item}</Inline>
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <Md
                      source={list.items.map(item => `- ${item}`).join("\n")}
                    />
                  )}
                </div>
                <Md source={list.after} />
              </div>
            )
          })}
        </div>

        <div className="icg-grid icg-grid-2">
          <PhotoSlot photo={photos.pagoda} />
          <PhotoSlot photo={photos.pylon} />
        </div>

        <Part section={bring}>
          <div className="icg-split">
            <div className="icg-grid icg-grid-2">
              <Card title="Allowed">
                <IconList items={allowed.items} tone="yes" />
              </Card>
              <Card title="Not allowed">
                <IconList items={banned.items} tone="no" />
              </Card>
            </div>
            <div className="icg-stackcol">
              <Card title="Your cooler">
                <Cooler />
              </Card>
              <Card>
                <Md source={[banned.after, hotDay.after].join("\n\n")} />
              </Card>
            </div>
          </div>
        </Part>

        <Part section={weather}>
          {weather ? <Weather section={weather} /> : null}
        </Part>

        <Part section={infield}>
          <ul className="icg-grid icg-grid-2">
            {infieldList.items.map(item => (
              <li key={item} className="icg-card">
                <Inline>{item}</Inline>
              </li>
            ))}
          </ul>
        </Part>

        <Part section={rules}>
          <Card>
            <Md source={rules?.body ?? ""} />
          </Card>
        </Part>

        <SpeedwayMap />
      </Step>

      <Step index={3}>
        {leaving ? (
          <div className="icg-part">
            <h3 className="text-h3 font-semibold">{leaving.title}</h3>
            <div className="icg-card">
              <CarFront aria-hidden="true" className="icg-brand size-5" />
              <Md source={leaving.body} />
            </div>
          </div>
        ) : null}
        <ExitBars />
        <Part section={traditions}>
          <ul className="icg-grid icg-grid-3">
            {traditionList.items.map((item, index) => {
              const Icon = TRADITION_ICONS[index] ?? Flag
              return (
                <li key={item} className="icg-card">
                  <span className="icg-roundicon">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <p>
                    <Inline>{item}</Inline>
                  </p>
                </li>
              )
            })}
          </ul>
        </Part>
      </Step>

      <section
        id="checklist"
        aria-labelledby="checklist-heading"
        className="icg-section"
      >
        <div className="icg-sectionhead">
          <div>
            <h2 id="checklist-heading" className="text-h2 font-semibold">
              First-timer checklist
            </h2>
            <p className="text-muted-foreground">
              Tick as you go. Nothing is saved or sent.
            </p>
          </div>
          <IndycarPrintButton />
        </div>
        <div className="icg-grid icg-grid-2">
          {[
            {
              id: tips?.id,
              title: tips?.title,
              lead: tipList.before,
              items: tipList.items
            },
            {
              id: undefined,
              title: "For a long, hot day",
              lead: "",
              items: hotDay.items
            }
          ].map(group => (
            <div key={group.title} className="icg-card">
              <h3 id={group.id} className="icg-cardtitle">
                {group.title}
              </h3>
              {group.lead ? <p className="text-sm">{group.lead}</p> : null}
              <ul className="icg-check">
                {group.items.map(item => (
                  <li key={item}>
                    <label>
                      <input type="checkbox" />
                      <span>
                        <Inline>{item}</Inline>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="icg-stackcol">
          <PendingNote title="Re-entry rule: not on PitLane Travel yet">
            {reentry?.answer}
          </PendingNote>
          <PendingNote title="Bag size limit: not on PitLane Travel yet">
            {bagLine}
          </PendingNote>
        </div>
      </section>

      <GuideFanReports block={INDY_500_FIRST_TIMER_FAN_REPORTS} />

      {faq ? (
        <section aria-labelledby={faq.id} className="icg-section">
          <h2 id={faq.id} className="text-h2 font-semibold">
            {faq.title}
          </h2>
          <div className="icg-grid icg-grid-2">
            {questions.map(item => (
              <div key={item.question} className="icg-card">
                <h3 className="icg-cardtitle">{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {[...left.values()].map(section => (
        <section
          key={section.id}
          aria-labelledby={section.id}
          className="icg-section"
        >
          <h2 id={section.id} className="text-h2 font-semibold">
            {section.title}
          </h2>
          <Md source={section.body} />
        </section>
      ))}

      {sources ? (
        <section aria-labelledby={sources.id} className="icg-section">
          <h2 id={sources.id} className="text-h2 font-semibold">
            {sources.title}
          </h2>
          <Md source={sources.body} />
          <h3 className="icg-cardtitle">Photo and map credits</h3>
          <ul className="icg-credits">
            {[heroPhoto, heroMobilePhoto].map(photo =>
              photo ? (
                <li key={photo.src} className="attribution">
                  <IndyCarPhotoCreditLine photo={photo} />
                </li>
              ) : null
            )}
            {Object.values(photos).map(photo => (
              <li key={photo.id} className="attribution">
                <PhotoCreditLine photo={photo} />
              </li>
            ))}
            <li>
              <MapCreditLine />
            </li>
          </ul>
        </section>
      ) : null}
    </div>
  )
}
