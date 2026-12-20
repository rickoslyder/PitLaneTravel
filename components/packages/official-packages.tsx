import Link from "next/link"
import { ExternalLink as ExternalLinkIcon } from "lucide-react"
import {
  PACKAGES_CHECKED_ON,
  PACKAGES_CHECKED_ON_ISO,
  type OfficialPackageOffer,
  type OfficialPackageRace
} from "@/data/official-packages"
import { HubPhotoCredit, HubPhotoImage } from "@/components/hub/hub-photo"
import { MorePackageOptions } from "@/components/packages/more-package-options"
import { hasGrandstandGuide } from "@/lib/grandstand-guide-slugs"
import { hubPhoto } from "@/lib/hub-photos"
import { slugify } from "@/lib/series"

export function raceAnchor(race: OfficialPackageRace): string {
  return slugify(race.name)
}

function SellerLink({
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
      rel="noopener"
      className="text-primary inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
    >
      {children}
      <ExternalLinkIcon aria-hidden className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

function Checked() {
  return (
    <>
      checked{" "}
      <time dateTime={PACKAGES_CHECKED_ON_ISO}>{PACKAGES_CHECKED_ON}</time>
    </>
  )
}

function OfferCard({
  offer,
  linkLabel
}: {
  offer: OfficialPackageOffer
  linkLabel: string
}) {
  return (
    <li className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-4">
      <div className="space-y-1">
        <p className="text-foreground font-semibold">{offer.name}</p>
        <p className="text-muted-foreground text-small">{offer.seller}</p>
      </div>
      <p className="text-foreground">
        {offer.priceFrom ? (
          <>
            <span className="font-semibold">From {offer.priceFrom}</span>,{" "}
            <Checked />
          </>
        ) : (
          <>
            No public price, <Checked />
          </>
        )}
      </p>
      {offer.includes.length > 0 ? (
        <div>
          <p className="text-muted-foreground text-small font-medium">
            What&apos;s included
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {offer.includes.map(item => (
              <li key={item} className="break-words">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-auto pt-1">
        <SellerLink href={offer.url}>{linkLabel}</SellerLink>
      </div>
    </li>
  )
}

function AccessBadge({ race }: { race: OfficialPackageRace }) {
  if (race.access === "on-sale") return null
  const label =
    race.access === "deposit-only" ? "Deposit only" : "Waitlist only"
  return (
    <span className="text-small inline-flex items-center rounded-full border border-amber-600/40 bg-amber-50 px-3 py-0.5 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-100">
      {label}
    </span>
  )
}

function Subheading({ children }: { children: string }) {
  return <h3 className="text-foreground text-lg font-semibold">{children}</h3>
}

export function extraPackageItemCount(race: OfficialPackageRace): number {
  const extraF1x = Math.max(
    0,
    race.f1Experiences.offers.length -
      (race.f1Experiences.offers.length > 0 ? 1 : 0)
  )
  const store = race.f1Hospitality ? 1 : 0
  return extraF1x + race.circuitOffers.length + store
}

function F1ExperiencesIntro({ race }: { race: OfficialPackageRace }) {
  const f1x = race.f1Experiences
  if (f1x.offers.length > 0) {
    return (
      <p className="text-muted-foreground">
        {f1x.count === 1
          ? "One package listed"
          : `${f1x.count} packages listed`}
        . Prices are per person, without hotel; a hotel and daily transfers can
        be added on most packages.
      </p>
    )
  }
  return (
    <p>
      {race.access === "deposit-only"
        ? "Packages are not on sale yet. F1 Experiences is taking deposits for priority access before they go on sale. "
        : "Packages are not on sale yet. F1 Experiences is taking names on a waitlist. "}
      <span className="text-muted-foreground">
        (<Checked />
        .)
      </span>
    </p>
  )
}

function CircuitOffers({ race }: { race: OfficialPackageRace }) {
  if (race.circuitOffers.length === 0) return null
  return (
    <div className="space-y-3">
      <Subheading>From the circuit</Subheading>
      <p className="text-muted-foreground">
        The circuit or race promoter&apos;s own hospitality, priced in its own
        currency.
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {race.circuitOffers.map(offer => (
          <OfferCard
            key={offer.url + offer.name}
            offer={offer}
            linkLabel="See it on the official site"
          />
        ))}
      </ul>
    </div>
  )
}

function HospitalityStore({ race }: { race: OfficialPackageRace }) {
  const store = race.f1Hospitality
  if (!store) return null
  return (
    <div className="space-y-3">
      <Subheading>F1 Hospitality store</Subheading>
      {store.status === "on-sale" ? (
        <ul className="grid gap-4 md:grid-cols-2">
          <OfferCard
            offer={store}
            linkLabel="See it on the official F1 store"
          />
        </ul>
      ) : (
        <p>
          2027 hospitality on the official F1 store is waitlist only (
          <Checked />
          ).{" "}
          <SellerLink href={store.url}>
            Join the waitlist on the official F1 store
          </SellerLink>
        </p>
      )}
    </div>
  )
}

function AllF1ExperiencesLink({ race }: { race: OfficialPackageRace }) {
  const f1x = race.f1Experiences
  if (!f1x.url || f1x.offers.length === 0 || f1x.count <= f1x.offers.length) {
    return null
  }
  return (
    <p>
      <SellerLink href={f1x.url}>
        All {race.name} packages on F1 Experiences
      </SellerLink>
    </p>
  )
}

function OfficialPackageRaceBodyFull({ race }: { race: OfficialPackageRace }) {
  const f1x = race.f1Experiences
  return (
    <>
      <div className="space-y-3">
        <Subheading>F1 Experiences</Subheading>
        <F1ExperiencesIntro race={race} />
        {f1x.offers.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {f1x.offers.map(offer => (
              <OfferCard
                key={offer.url}
                offer={offer}
                linkLabel="See this package on F1 Experiences"
              />
            ))}
          </ul>
        ) : null}
        {f1x.url && f1x.offers.length === 0 ? (
          <SellerLink href={f1x.url}>
            {race.access === "deposit-only"
              ? "Deposit details on F1 Experiences"
              : "Join the waitlist on F1 Experiences"}
          </SellerLink>
        ) : null}
        <AllF1ExperiencesLink race={race} />
      </div>
      <CircuitOffers race={race} />
      <HospitalityStore race={race} />
    </>
  )
}

function OfficialPackageRaceBodyCompact({
  race
}: {
  race: OfficialPackageRace
}) {
  const f1x = race.f1Experiences
  const lead = f1x.offers[0]
  const rest = f1x.offers.slice(1)
  const extras = extraPackageItemCount(race)

  return (
    <>
      <div className="space-y-3">
        <Subheading>F1 Experiences</Subheading>
        <F1ExperiencesIntro race={race} />
        {lead ? (
          <ul className="grid gap-4">
            <OfferCard
              offer={lead}
              linkLabel="See this package on F1 Experiences"
            />
          </ul>
        ) : null}
        {f1x.url && f1x.offers.length === 0 ? (
          <SellerLink href={f1x.url}>
            {race.access === "deposit-only"
              ? "Deposit details on F1 Experiences"
              : "Join the waitlist on F1 Experiences"}
          </SellerLink>
        ) : null}
        {extras === 0 ? <AllF1ExperiencesLink race={race} /> : null}
      </div>
      {extras > 0 ? (
        <MorePackageOptions count={extras}>
          {rest.length > 0 ? (
            <ul className="grid gap-4">
              {rest.map(offer => (
                <OfferCard
                  key={offer.url}
                  offer={offer}
                  linkLabel="See this package on F1 Experiences"
                />
              ))}
            </ul>
          ) : null}
          <AllF1ExperiencesLink race={race} />
          <CircuitOffers race={race} />
          <HospitalityStore race={race} />
        </MorePackageOptions>
      ) : null}
    </>
  )
}

export function OfficialPackageRaceSection({
  race
}: {
  race: OfficialPackageRace
}) {
  const id = raceAnchor(race)
  const photo = race.circuitSlug ? hubPhoto(race.circuitSlug) : null
  return (
    <section aria-labelledby={id} className="space-y-6 border-t pt-8">
      <header className="grid gap-4 md:grid-cols-[1fr_minmax(0,300px)] md:items-start md:gap-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2
              id={id}
              className="text-h2 text-foreground scroll-mt-24 font-bold"
            >
              {race.name}
            </h2>
            <AccessBadge race={race} />
          </div>
          <p className="text-muted-foreground">
            Round {race.round} · {race.dates} · {race.circuit}, {race.city}
          </p>
          {race.circuitSlug && hasGrandstandGuide(race.circuitSlug) ? (
            <p>
              <Link
                href={`/circuits/${race.circuitSlug}/grandstands`}
                className="text-primary font-medium underline-offset-4 hover:underline"
              >
                Compare grandstands at {race.circuit}
              </Link>
            </p>
          ) : null}
        </div>
        {photo ? (
          <figure className="order-first space-y-1 md:order-none">
            <div className="bg-muted aspect-[16/6] overflow-hidden rounded-lg md:aspect-[16/10]">
              <HubPhotoImage
                photo={photo}
                sizes="(min-width: 768px) 300px, 100vw"
              />
            </div>
            <figcaption>
              <HubPhotoCredit photo={photo} />
            </figcaption>
          </figure>
        ) : null}
      </header>

      <div className="md:hidden">
        <OfficialPackageRaceBodyCompact race={race} />
      </div>
      <div className="hidden md:block">
        <OfficialPackageRaceBodyFull race={race} />
      </div>
    </section>
  )
}
