import Link from "next/link"
import { ExternalLink as ExternalLinkIcon } from "lucide-react"
import {
  PACKAGES_CHECKED_ON,
  PACKAGES_CHECKED_ON_ISO,
  type OfficialPackageOffer,
  type OfficialPackageRace
} from "@/data/official-packages"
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

export function OfficialPackageRaceSection({
  race
}: {
  race: OfficialPackageRace
}) {
  const id = raceAnchor(race)
  const f1x = race.f1Experiences
  const store = race.f1Hospitality
  return (
    <section aria-labelledby={id} className="space-y-6 border-t pt-8">
      <header className="space-y-2">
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
        {race.circuitSlug ? (
          <p>
            <Link
              href={`/circuits/${race.circuitSlug}/grandstands`}
              className="text-primary font-medium underline-offset-4 hover:underline"
            >
              Compare grandstands at {race.circuit}
            </Link>
          </p>
        ) : null}
      </header>

      <div className="space-y-3">
        <Subheading>F1 Experiences</Subheading>
        {f1x.offers.length > 0 ? (
          <>
            <p className="text-muted-foreground">
              {f1x.count === 1
                ? "One package listed"
                : `${f1x.count} packages listed`}
              . Prices are per person, without hotel; a hotel and daily
              transfers can be added on most packages.
            </p>
            <ul className="grid gap-4 md:grid-cols-2">
              {f1x.offers.map(offer => (
                <OfferCard
                  key={offer.url}
                  offer={offer}
                  linkLabel="See this package on F1 Experiences"
                />
              ))}
            </ul>
          </>
        ) : (
          <p>
            {race.access === "deposit-only"
              ? "Packages are not on sale yet. F1 Experiences is taking deposits for priority access before they go on sale. "
              : "Packages are not on sale yet. F1 Experiences is taking names on a waitlist. "}
            <span className="text-muted-foreground">
              (<Checked />
              .)
            </span>
          </p>
        )}
        {f1x.url && f1x.offers.length === 0 ? (
          <SellerLink href={f1x.url}>
            {race.access === "deposit-only"
              ? "Deposit details on F1 Experiences"
              : "Join the waitlist on F1 Experiences"}
          </SellerLink>
        ) : null}
        {f1x.url && f1x.offers.length > 0 && f1x.count > f1x.offers.length ? (
          <p>
            <SellerLink href={f1x.url}>
              All {race.name} packages on F1 Experiences
            </SellerLink>
          </p>
        ) : null}
      </div>

      {race.circuitOffers.length > 0 ? (
        <div className="space-y-3">
          <Subheading>From the circuit</Subheading>
          <p className="text-muted-foreground">
            The circuit or race promoter&apos;s own hospitality, priced in its
            own currency.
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
      ) : null}

      {store ? (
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
      ) : null}
    </section>
  )
}
