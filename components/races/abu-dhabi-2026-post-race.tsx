import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ABU_DHABI_2026_CHAMPIONSHIP_SOURCES,
  ABU_DHABI_2026_CHECKED_ON,
  ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP,
  ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE,
  ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP,
  ABU_DHABI_2026_GETTING_THERE,
  ABU_DHABI_2026_KEY_FACTS,
  ABU_DHABI_2026_KEY_FACTS_SOURCE,
  ABU_DHABI_2026_NEXT_RACE,
  ABU_DHABI_2026_OFFICIAL_RESULT_LINKS,
  ABU_DHABI_2026_PLAN_YOUR_TRIP,
  ABU_DHABI_2026_RACE_RESULT,
  ABU_DHABI_2026_STATUS_LINE,
  ABU_DHABI_2026_SUMMARY,
  ABU_DHABI_2026_WHAT_HAPPENED,
  RESULT_STATUS_LABEL
} from "@/data/races/abu-dhabi-grand-prix-2026-result"

const SECTION_CLASS = "max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
const CARD_CLASS = "bg-card rounded-lg border p-5 sm:p-6"
const HEADING_CLASS = "text-h2 font-semibold"
const TABLE_CLASS = "w-full border-collapse text-left text-sm"
const TH_CLASS = "text-muted-foreground border-b py-2 pr-4 font-medium"
const TD_CLASS = "border-b py-2 pr-4 last:border-0"

function ExternalLink({
  href,
  children
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4"
    >
      {children}
    </a>
  )
}

function ResultStatusNote({ className }: { className?: string }) {
  return (
    <p
      data-result-status=""
      className={`text-muted-foreground text-sm italic ${className ?? ""}`}
    >
      {RESULT_STATUS_LABEL}
    </p>
  )
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className={HEADING_CLASS}>{children}</h2>
}

export function AbuDhabi2026PostRace() {
  return (
    <div data-abu-dhabi-2026-post-race="">
      <section
        className={SECTION_CLASS}
        aria-label="2026 Abu Dhabi race status"
      >
        <div className={CARD_CLASS}>
          <Badge variant="secondary" className="font-medium">
            {ABU_DHABI_2026_STATUS_LINE}
          </Badge>

          <div className="mt-5 space-y-3">
            {ABU_DHABI_2026_SUMMARY.map(paragraph => (
              <p key={paragraph} className="text-base leading-7">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className={SECTION_CLASS} aria-labelledby="abu-dhabi-result">
        <div className={CARD_CLASS}>
          <SectionHeading>
            <span id="abu-dhabi-result">Race result</span>
          </SectionHeading>
          <ResultStatusNote className="mt-2" />
          <div className="mt-4 overflow-x-auto">
            <table className={TABLE_CLASS}>
              <tbody>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Winner
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.winner.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.winner.team})
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Second
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.second.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.second.team}),{" "}
                    {ABU_DHABI_2026_RACE_RESULT.second.gap}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Third
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.third.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.third.team}),{" "}
                    {ABU_DHABI_2026_RACE_RESULT.third.gap}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Fourth
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.fourth.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.fourth.team}),{" "}
                    {ABU_DHABI_2026_RACE_RESULT.fourth.gap}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Fifth
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.fifth.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.fifth.team}),{" "}
                    {ABU_DHABI_2026_RACE_RESULT.fifth.gap}{" "}
                    {ABU_DHABI_2026_RACE_RESULT.fifth.note}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Pole position
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.pole.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.pole.team}),{" "}
                    {ABU_DHABI_2026_RACE_RESULT.pole.time},{" "}
                    {ABU_DHABI_2026_RACE_RESULT.pole.note}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Fastest lap
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.fastestLap.driver} (
                    {ABU_DHABI_2026_RACE_RESULT.fastestLap.team}),{" "}
                    {ABU_DHABI_2026_RACE_RESULT.fastestLap.time} on lap{" "}
                    {ABU_DHABI_2026_RACE_RESULT.fastestLap.lap}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b py-2 pr-4 font-medium">
                    Laps
                  </th>
                  <td className={TD_CLASS}>
                    {ABU_DHABI_2026_RACE_RESULT.laps}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2 pr-4 font-medium">
                    Race time
                  </th>
                  <td className="py-2 pr-4">
                    {ABU_DHABI_2026_RACE_RESULT.raceTime}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-base leading-7">
            <strong>What happened:</strong> {ABU_DHABI_2026_WHAT_HAPPENED}
          </p>
          <p className="text-muted-foreground mt-4 text-sm leading-6">
            Full results:{" "}
            {ABU_DHABI_2026_OFFICIAL_RESULT_LINKS.map((link, index) => (
              <span key={link.href}>
                {index > 0 ? " · " : null}
                <ExternalLink href={link.href}>{link.label}</ExternalLink>
              </span>
            ))}
            . Checked {ABU_DHABI_2026_CHECKED_ON}.
          </p>
        </div>
      </section>

      <section className={SECTION_CLASS} aria-labelledby="abu-dhabi-standings">
        <div className={CARD_CLASS}>
          <SectionHeading>
            <span id="abu-dhabi-standings">Championship standings</span>
          </SectionHeading>
          <ResultStatusNote className="mt-2" />
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            Sources:{" "}
            {ABU_DHABI_2026_CHAMPIONSHIP_SOURCES.map((source, index) => (
              <span key={source.href}>
                {index > 0 ? " · " : null}
                <ExternalLink href={source.href}>{source.label}</ExternalLink>
              </span>
            ))}
            . Checked {ABU_DHABI_2026_CHECKED_ON}.
          </p>

          <h3 className="mt-5 text-base font-semibold">
            Drivers&apos; championship
          </h3>
          <div className="mt-2 overflow-x-auto">
            <table className={TABLE_CLASS}>
              <thead>
                <tr>
                  <th className={TH_CLASS}>Pos.</th>
                  <th className={TH_CLASS}>Driver</th>
                  <th className={TH_CLASS}>Team</th>
                  <th className={TH_CLASS}>Points</th>
                </tr>
              </thead>
              <tbody>
                {ABU_DHABI_2026_DRIVERS_CHAMPIONSHIP.map(row => (
                  <tr key={row.position}>
                    <td className={TD_CLASS}>{row.position}</td>
                    <td className={TD_CLASS}>{row.driver}</td>
                    <td className={TD_CLASS}>{row.team}</td>
                    <td className="border-b py-2 last:border-0">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-5 text-base font-semibold">
            Constructors&apos; championship
          </h3>
          <div className="mt-2 overflow-x-auto">
            <table className={TABLE_CLASS}>
              <thead>
                <tr>
                  <th className={TH_CLASS}>Pos.</th>
                  <th className={TH_CLASS}>Team</th>
                  <th className={TH_CLASS}>Points</th>
                </tr>
              </thead>
              <tbody>
                {ABU_DHABI_2026_CONSTRUCTORS_CHAMPIONSHIP.map(row => (
                  <tr key={row.position}>
                    <td className={TD_CLASS}>{row.position}</td>
                    <td className={TD_CLASS}>{row.team}</td>
                    <td className="border-b py-2 last:border-0">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-base leading-7">
            {ABU_DHABI_2026_CONSTRUCTORS_P3_SENTENCE}
          </p>
        </div>
      </section>

      <section className={SECTION_CLASS} aria-labelledby="abu-dhabi-key-facts">
        <div className={CARD_CLASS}>
          <SectionHeading>
            <span id="abu-dhabi-key-facts">Key facts</span>
          </SectionHeading>
          <div className="mt-4 overflow-x-auto">
            <table className={TABLE_CLASS}>
              <tbody>
                {ABU_DHABI_2026_KEY_FACTS.map(fact => (
                  <tr key={fact.label}>
                    <th scope="row" className="border-b py-2 pr-4 font-medium">
                      {fact.label}
                    </th>
                    <td className={TD_CLASS}>{fact.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground mt-4 text-sm leading-6">
            Source:{" "}
            <ExternalLink href={ABU_DHABI_2026_KEY_FACTS_SOURCE.href}>
              {ABU_DHABI_2026_KEY_FACTS_SOURCE.label}
            </ExternalLink>
            .
          </p>
        </div>
      </section>

      <section className={SECTION_CLASS} aria-labelledby="abu-dhabi-next-race">
        <div className={CARD_CLASS}>
          <SectionHeading>
            <span id="abu-dhabi-next-race">
              {ABU_DHABI_2026_NEXT_RACE.heading}
            </span>
          </SectionHeading>
          <div className="mt-3 space-y-3">
            {ABU_DHABI_2026_NEXT_RACE.paragraphs.map(paragraph => (
              <p key={paragraph} className="text-base leading-7">
                {paragraph}
              </p>
            ))}
          </div>
          <p className="mt-3 text-base leading-7">
            <strong>Tickets:</strong> {ABU_DHABI_2026_NEXT_RACE.tickets}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="font-medium">
              {ABU_DHABI_2026_NEXT_RACE.chip}
            </Badge>
            <Button asChild>
              <a
                href={ABU_DHABI_2026_NEXT_RACE.primary.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {ABU_DHABI_2026_NEXT_RACE.primary.label}
              </a>
            </Button>
            <ExternalLink href={ABU_DHABI_2026_NEXT_RACE.secondary.href}>
              {ABU_DHABI_2026_NEXT_RACE.secondary.label}
            </ExternalLink>
          </div>
          <p className="text-muted-foreground mt-4 text-sm leading-6">
            Sources:{" "}
            {ABU_DHABI_2026_NEXT_RACE.sources.map((source, index) => (
              <span key={source.href}>
                {index > 0 ? " · " : null}
                <ExternalLink href={source.href}>{source.label}</ExternalLink>
              </span>
            ))}
            .
          </p>
        </div>
      </section>

      <section
        className={SECTION_CLASS}
        aria-labelledby="abu-dhabi-getting-there"
      >
        <div className={CARD_CLASS}>
          <SectionHeading>
            <span id="abu-dhabi-getting-there">Getting there</span>
          </SectionHeading>
          <p className="mt-3 text-base leading-7">
            {ABU_DHABI_2026_GETTING_THERE.text} Source:{" "}
            <ExternalLink href={ABU_DHABI_2026_GETTING_THERE.source.href}>
              {ABU_DHABI_2026_GETTING_THERE.source.label}
            </ExternalLink>
            .
          </p>
        </div>
      </section>

      <section className={SECTION_CLASS} aria-labelledby="abu-dhabi-plan">
        <div className={CARD_CLASS}>
          <SectionHeading>
            <span id="abu-dhabi-plan">Plan your trip</span>
          </SectionHeading>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-base leading-7">
            {ABU_DHABI_2026_PLAN_YOUR_TRIP.map(link => (
              <li key={link.href}>
                <Link href={link.href} className="underline underline-offset-4">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
