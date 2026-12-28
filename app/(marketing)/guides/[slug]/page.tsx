import { DisplayHeadings } from "@/components/display-headings"
import { F1TicketSaleTable } from "@/components/guides/f1-ticket-sale-table"
import { GuideBlocks } from "@/components/guides/guide-blocks"
import { requireGuideHero } from "@/components/guides/guide-hero"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { GuideShell } from "@/components/guides/guide-shell"
import { GuideWithFigures } from "@/components/guides/guide-with-figures"
import { IndycarFirstTimerGuide } from "@/components/guides/indycar-first-timer"
import { IndycarTripCost } from "@/components/guides/indycar-trip-cost"
import { IndycarOnSaleTracker } from "@/components/guides/indycar-tracker"
import { YasMarinaLocator } from "@/components/maps/yas-marina-locator"
import { PlanByFanType } from "@/components/guides/plan-by-fan-type"
import { motogpWecFormulaETicketSaleFaq } from "@/data/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e-faq"
import { leMans2027FirstTimerFaq } from "@/data/guides/24-hours-of-le-mans-2027-first-timer-guide-faq"
import { abuDhabiGrandPrixTravelGuideFaq } from "@/data/guides/abu-dhabi-grand-prix-travel-guide-faq"
import { azerbaijanGp2027Faq } from "@/data/guides/azerbaijan-grand-prix-2027-faq"
import { barberIndycar2027Faq } from "@/data/guides/barber-indycar-2027-tickets-travel-planner-faq"
import { britishMotogpSilverstone2027Faq } from "@/data/guides/british-motogp-silverstone-2027-tickets-travel-guide-faq"
import { detroitGp2027Faq } from "@/data/guides/detroit-grand-prix-2027-tickets-travel-guide-faq"
import { f1TicketSaleFaq } from "@/data/guides/f1-2027-ticket-on-sale-faq"
import { f1TicketSales2027 } from "@/data/guides/f1-2027-ticket-sales"
import { f1HospitalityVsGrandstand2027Faq } from "@/data/guides/f1-hospitality-vs-grandstand-2027-faq"
import { f1RaceTripCost2027Faq } from "@/data/guides/f1-race-trip-cost-2027-faq"
import { f1TicketsAfterYouBuyFaq } from "@/data/guides/f1-tickets-after-you-buy-refunds-transfers-resale-faq"
import { f1WhichDayToGoFaq } from "@/data/guides/f1-which-day-to-go-faq"
import { indianapolis5002027FirstTimerFaq } from "@/data/guides/indianapolis-500-2027-first-timer-guide-faq"
import { hondaIndy200MidOhio2027Faq } from "@/data/guides/honda-indy-200-mid-ohio-2027-planner-faq"
import { indycarRaceTripCost2027Faq } from "@/data/guides/indycar-race-trip-cost-2027-faq"
import { indycar2027TicketOnSaleFaq } from "@/data/guides/indycar-2027-ticket-on-sale-dates-faq"
import { indycarPhoenix2027Faq } from "@/data/guides/indycar-phoenix-2027-planner-faq"
import { kansasSpeedway2027WeekendFaq } from "@/data/guides/kansas-speedway-2027-indycar-nascar-weekend-guide-faq"
import { longBeachGp2027Faq } from "@/data/guides/long-beach-grand-prix-2027-tickets-travel-guide-faq"
import { monacoGp2027Faq } from "@/data/guides/monaco-grand-prix-2027-tickets-travel-guide-faq"
import { motogp2027FirstTimerFaq } from "@/data/guides/motogp-2027-first-timer-guide-faq"
import { motogpSachsenring2027Faq } from "@/data/guides/motogp-sachsenring-2027-tickets-travel-guide-faq"
import { sixHoursOfSpa2027Faq } from "@/data/guides/6-hours-of-spa-2027-tickets-planner-faq"
import { wecLaunchWeekFaq } from "@/data/guides/wec-2027-launch-week-faq"
import { whereToStayF1RaceWeekendFaq } from "@/data/guides/where-to-stay-f1-race-weekend-faq"
import { resolveGuideFacts } from "@/lib/guide-facts"
import { getGuidePresentation } from "@/lib/guide-presentation"
import { extractGuideHeadings } from "@/lib/guide-toc"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb"
import { brand } from "@/config/brand"
import {
  absoluteUrl,
  buildArticleJsonLd,
  buildGuideBreadcrumbJsonLd,
  getGuide,
  guidePath,
  listGuides,
  raceLinkLabel,
  serializeJsonLd,
  type Guide
} from "@/lib/guides"
import { shortPageLabel } from "@/lib/guide-table-scroll"
import { DEFAULT_OG_IMAGE_URL, pageSeo } from "@/lib/site-metadata"
import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"

interface GuidePageProps {
  params: Promise<{ slug: string }>
}

const TICKET_SALE_TABLE = "{{f1-2027-ticket-sales}}"
const ABU_DHABI_GUIDE = "abu-dhabi-grand-prix-travel-guide"
const INDY_500_FIRST_TIMER_GUIDE = "indianapolis-500-2027-first-timer-guide"
const INDYCAR_ON_SALE_GUIDE = "indycar-2027-ticket-on-sale-dates"
const INDYCAR_TRIP_COST_GUIDE = "indycar-race-trip-cost-2027"
const STAY_HEADING =
  "## Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"
const STAY_INTRO =
  "This table is our editorial judgement. The transport facts come from official sources linked below."

const NEW_GUIDE_SLUGS = new Set([
  "wec-2027-launch-week",
  "azerbaijan-grand-prix-2027-tickets-travel",
  "2027-ticket-on-sale-dates-motogp-wec-formula-e",
  "where-to-stay-f1-race-weekend",
  "f1-which-day-to-go",
  "f1-race-trip-cost-2027",
  "f1-tickets-after-you-buy-refunds-transfers-resale",
  "motogp-2027-first-timer-guide",
  "24-hours-of-le-mans-2027-first-timer-guide",
  "f1-hospitality-vs-grandstand-2027",
  INDY_500_FIRST_TIMER_GUIDE,
  INDYCAR_ON_SALE_GUIDE,
  INDYCAR_TRIP_COST_GUIDE,
  "6-hours-of-spa-2027-tickets-planner",
  "motogp-sachsenring-2027-tickets-travel-guide",
  "honda-indy-200-mid-ohio-2027-planner",
  "indycar-phoenix-2027-planner",
  "kansas-speedway-2027-indycar-nascar-weekend-guide",
  "long-beach-grand-prix-2027-tickets-travel-guide",
  "barber-indycar-2027-tickets-travel-planner",
  "detroit-grand-prix-2027-tickets-travel-guide",
  "british-motogp-silverstone-2027-tickets-travel-guide",
  "monaco-grand-prix-2027-tickets-travel-guide"
])

function faqJsonLdForNewGuide(slug: string) {
  if (slug === "abu-dhabi-grand-prix-travel-guide") {
    return abuDhabiGrandPrixTravelGuideFaq
  }
  if (slug === "wec-2027-launch-week") return wecLaunchWeekFaq
  if (slug === "azerbaijan-grand-prix-2027-tickets-travel") {
    return azerbaijanGp2027Faq
  }
  if (slug === "2027-ticket-on-sale-dates-motogp-wec-formula-e") {
    return motogpWecFormulaETicketSaleFaq
  }
  if (slug === "where-to-stay-f1-race-weekend") {
    return whereToStayF1RaceWeekendFaq
  }
  if (slug === "f1-which-day-to-go") {
    return f1WhichDayToGoFaq
  }
  if (slug === "f1-race-trip-cost-2027") {
    return f1RaceTripCost2027Faq
  }
  if (slug === "f1-tickets-after-you-buy-refunds-transfers-resale") {
    return f1TicketsAfterYouBuyFaq
  }
  if (slug === "motogp-2027-first-timer-guide") {
    return motogp2027FirstTimerFaq
  }
  if (slug === "24-hours-of-le-mans-2027-first-timer-guide") {
    return leMans2027FirstTimerFaq
  }
  if (slug === "f1-hospitality-vs-grandstand-2027") {
    return f1HospitalityVsGrandstand2027Faq
  }
  if (slug === INDY_500_FIRST_TIMER_GUIDE) {
    return indianapolis5002027FirstTimerFaq
  }
  if (slug === INDYCAR_ON_SALE_GUIDE) {
    return indycar2027TicketOnSaleFaq
  }
  if (slug === INDYCAR_TRIP_COST_GUIDE) {
    return indycarRaceTripCost2027Faq
  }
  if (slug === "6-hours-of-spa-2027-tickets-planner") {
    return sixHoursOfSpa2027Faq
  }
  if (slug === "motogp-sachsenring-2027-tickets-travel-guide") {
    return motogpSachsenring2027Faq
  }
  if (slug === "honda-indy-200-mid-ohio-2027-planner") {
    return hondaIndy200MidOhio2027Faq
  }
  if (slug === "indycar-phoenix-2027-planner") {
    return indycarPhoenix2027Faq
  }
  if (slug === "kansas-speedway-2027-indycar-nascar-weekend-guide") {
    return kansasSpeedway2027WeekendFaq
  }
  if (slug === "long-beach-grand-prix-2027-tickets-travel-guide") {
    return longBeachGp2027Faq
  }
  if (slug === "barber-indycar-2027-tickets-travel-planner") {
    return barberIndycar2027Faq
  }
  if (slug === "detroit-grand-prix-2027-tickets-travel-guide") {
    return detroitGp2027Faq
  }
  if (slug === "british-motogp-silverstone-2027-tickets-travel-guide") {
    return britishMotogpSilverstone2027Faq
  }
  if (slug === "monaco-grand-prix-2027-tickets-travel-guide") {
    return monacoGp2027Faq
  }
  return null
}

/** Guides with their own layout, drawn from the same guide file. */
function guideTemplate(slug: string) {
  if (slug === INDY_500_FIRST_TIMER_GUIDE) return IndycarFirstTimerGuide
  if (slug === INDYCAR_ON_SALE_GUIDE) return IndycarOnSaleTracker
  if (slug === INDYCAR_TRIP_COST_GUIDE) return IndycarTripCost
  return null
}

function bodyWithoutHeadline(body: string, headline: string): string {
  const prefix = `# ${headline}`
  if (!body.startsWith(prefix)) return body
  return body.slice(prefix.length).replace(/^\n+/, "")
}

function scrollLabelFor(slug: string): string | undefined {
  if (slug === "wec-2027-launch-week") {
    return "World Endurance Championship 2027 launch week"
  }
  if (slug === "two-races-one-trip-2027") {
    return "Two races in one trip"
  }
  if (slug === "which-race-first-2027") {
    return "Which race to go to first"
  }
  if (slug === "f1-hospitality-vs-grandstand-2027") {
    return "F1 hospitality vs a grandstand seat"
  }
  if (slug === "f1-race-trip-cost-2027") {
    return "F1 race trip cost"
  }
  if (slug === INDYCAR_TRIP_COST_GUIDE) {
    return "IndyCar 2027 trip cost"
  }
  if (slug === "f1-which-day-to-go") {
    return "Which day to go to an F1 Grand Prix"
  }
  if (slug === "motogp-2027-first-timer-guide") {
    return "MotoGP 2027 for first-timers"
  }
  return undefined
}

const STAY_HEADING_TEXT = STAY_HEADING.replace(/^##\s+/, "")

function pageLabelFor(slug: string, fallback?: string): string | undefined {
  return (
    scrollLabelFor(slug) ?? (fallback ? shortPageLabel(fallback) : undefined)
  )
}

/** Visual blocks for a guide, keyed by the heading each one follows. */
function blocksAfterHeading(slug: string): Record<string, ReactNode> {
  const placed = getGuidePresentation(slug)?.afterHeading
  if (!placed) return {}
  return Object.fromEntries(
    Object.entries(placed).map(([id, blocks]) => [
      id,
      <GuideBlocks key={id} blocks={blocks} />
    ])
  )
}

function renderGuideChunk(
  source: string,
  slug: string,
  answerFirst: boolean,
  sectionTitle?: string,
  pageLabel?: string
): ReactNode {
  const scrollLabel = pageLabelFor(slug, pageLabel)
  const beforeFirstHeading = sectionTitle === undefined
  if (slug === ABU_DHABI_GUIDE) {
    const headingAt = source.indexOf(STAY_HEADING)
    const introAt = source.indexOf(STAY_INTRO)
    if (headingAt >= 0 && introAt > headingAt) {
      const cut = introAt + STAY_INTRO.length
      return (
        <>
          <GuideMarkdown
            source={source.slice(0, cut)}
            scrollLabel={scrollLabel}
            sectionTitle={sectionTitle}
            answerFirst={answerFirst}
            beforeFirstHeading={beforeFirstHeading}
          />
          <YasMarinaLocator kind="stay-zones" />
          {renderGuideChunk(
            source.slice(cut),
            slug,
            false,
            STAY_HEADING_TEXT,
            pageLabel
          )}
        </>
      )
    }
  }
  if (
    slug === "f1-2027-ticket-on-sale-dates" &&
    source.includes(TICKET_SALE_TABLE)
  ) {
    const [before, after] = source.split(TICKET_SALE_TABLE)
    return (
      <>
        <GuideMarkdown
          source={before}
          scrollLabel={scrollLabel}
          answerFirst={answerFirst}
          beforeFirstHeading={beforeFirstHeading}
        />
        <F1TicketSaleTable rows={f1TicketSales2027} />
        {after
          ? renderGuideChunk(after, slug, false, sectionTitle, pageLabel)
          : null}
      </>
    )
  }
  return (
    <GuideMarkdown
      source={source}
      fitWideTables={
        slug === "2027-ticket-on-sale-dates-motogp-wec-formula-e" ||
        slug === "wec-2027-launch-week"
      }
      scrollWideTables={slug === "wec-2027-launch-week"}
      scrollLabel={scrollLabel}
      sectionTitle={sectionTitle}
      answerFirst={answerFirst}
      beforeFirstHeading={beforeFirstHeading}
      afterHeading={blocksAfterHeading(slug)}
    />
  )
}

function GuideBody({
  body,
  headline,
  slug
}: {
  body: string
  headline: string
  slug: string
}) {
  const source = resolveGuideFacts(bodyWithoutHeadline(body, headline))
  return (
    <GuideWithFigures
      routeKey={slug}
      source={source}
      renderMarkdown={(markdown, answerFirst, sectionTitle) =>
        renderGuideChunk(markdown, slug, answerFirst, sectionTitle, headline)
      }
    />
  )
}

/** Links to the guide's sub-pages and race pages, below the article. */
function GuideTail({ guide }: { guide: Guide }) {
  return (
    <>
      <PlanByFanType hubSlug={guide.slug} />

      {guide.relatedRaces.length > 0 && (
        <section
          aria-labelledby="guide-race-pages-heading"
          className="mt-12 border-t pt-8"
        >
          <h3 id="guide-race-pages-heading" className="text-h3 font-semibold">
            Race pages
          </h3>
          <ul className="mt-4 space-y-2">
            {guide.relatedRaces.map(raceSlug => (
              <li key={raceSlug}>
                <Link
                  href={`/races/${raceSlug}`}
                  prefetch={false}
                  className="hover:underline"
                >
                  {raceLinkLabel(raceSlug)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export const revalidate = 3600

export function generateStaticParams() {
  return listGuides().map(guide => ({ slug: guide.slug }))
}

export async function generateMetadata({
  params
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) {
    return { title: `Guide | ${brand.name}` }
  }

  const seo = pageSeo(guidePath(guide.slug))
  const canonical = absoluteUrl(guidePath(guide.slug))
  const documentTitle = `${guide.title} | ${brand.name}`
  const image = guide.heroImage
    ? guide.heroImage.startsWith("http")
      ? guide.heroImage
      : absoluteUrl(guide.heroImage)
    : DEFAULT_OG_IMAGE_URL

  return {
    title: documentTitle,
    description: guide.description,
    alternates: seo.alternates,
    ...(NEW_GUIDE_SLUGS.has(guide.slug)
      ? { robots: { index: true, follow: true } }
      : {}),
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: "article",
      url: canonical,
      locale: "en_GB",
      siteName: brand.name,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      authors: [guide.author],
      images: [{ url: image, alt: guide.title }]
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
      images: [image]
    }
  }
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) notFound()

  const faqJsonLd = faqJsonLdForNewGuide(guide.slug)
  const Template = guideTemplate(guide.slug)
  const presentation = getGuidePresentation(guide.slug)
  // Every guide opens with a hero image: a required part of the template.
  const hero = requireGuideHero(guide.slug)
  const article = (
    <article className="max-w-page px-gutter mx-auto w-full py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildArticleJsonLd(guide))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildGuideBreadcrumbJsonLd(guide))
        }}
      />
      {guide.slug === "f1-2027-ticket-on-sale-dates" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(f1TicketSaleFaq)
          }}
        />
      )}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(faqJsonLd)
          }}
        />
      )}

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/guides">Guides</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{guide.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {Template ? (
        <>
          <Template guide={guide} hero={hero} />
          <GuideTail guide={guide} />
        </>
      ) : (
        <GuideShell
          title={guide.headline}
          publishedAt={guide.publishedAt}
          updatedAt={guide.updatedAt}
          readingMinutes={guide.readingMinutes}
          headings={extractGuideHeadings(
            resolveGuideFacts(bodyWithoutHeadline(guide.body, guide.headline))
          )}
          facts={presentation?.facts}
          hero={hero}
        >
          <GuideBody
            body={guide.body}
            headline={guide.headline}
            slug={guide.slug}
          />
          <GuideTail guide={guide} />
        </GuideShell>
      )}
    </article>
  )

  return <DisplayHeadings>{article}</DisplayHeadings>
}
