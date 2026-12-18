import {
  OFFICIAL_PACKAGE_RACES,
  PACKAGES_CHECKED_ON,
  PACKAGES_CHECKED_ON_ISO
} from "@/data/official-packages"

const SELLERS = [
  {
    name: "F1 Experiences",
    body: "The official Formula 1 experience programme. Each race lists its lowest-priced package first, and says when a race is waitlist or deposit only."
  },
  {
    name: "The circuit or promoter",
    body: "Hospitality the circuit sells itself, shown only where the circuit publishes a price."
  },
  {
    name: "The official F1 store",
    body: "Hospitality on the official F1 store, shown as on sale or as a waitlist."
  }
] as const

/**
 * Counts and the three sellers, read from the same list as the race sections
 * below, so the numbers on top always match the page.
 */
export function PackagesOverview() {
  const races = OFFICIAL_PACKAGE_RACES
  const onSale = races.filter(race => race.access === "on-sale").length
  const deposit = races.filter(race => race.access === "deposit-only").length
  const waitlist = races.filter(race => race.access === "waitlist-only").length
  const priced = races.reduce((sum, race) => sum + race.f1Experiences.count, 0)
  const stats = [
    { label: "Races listed", value: races.length, note: "The 2027 F1 season" },
    {
      label: "Packages on sale",
      value: onSale,
      note: "Races with priced packages on F1 Experiences"
    },
    {
      label: "Deposit or waitlist",
      value: deposit + waitlist,
      note: `${deposit} deposit only, ${waitlist} waitlist only`
    },
    {
      label: "Priced F1 Experiences packages",
      value: priced,
      note: "Counted across all races"
    }
  ]
  return (
    <div className="mt-8 space-y-8">
      <section aria-labelledby="packages-glance" className="space-y-3">
        <h2 id="packages-glance" className="text-h2 text-foreground font-bold">
          At a glance
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(stat => (
            <div key={stat.label} className="bg-card rounded-xl border p-4">
              <dt className="text-muted-foreground text-small font-medium uppercase tracking-wide">
                {stat.label}
              </dt>
              <dd className="text-foreground mt-1 text-3xl font-bold">
                {stat.value}
              </dd>
              <dd className="text-muted-foreground text-small mt-1">
                {stat.note}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground text-small">
          Counts as of{" "}
          <time dateTime={PACKAGES_CHECKED_ON_ISO}>{PACKAGES_CHECKED_ON}</time>,
          read from the sellers&apos; own pages.
        </p>
      </section>

      <section aria-labelledby="packages-sellers" className="space-y-3">
        <h2 id="packages-sellers" className="text-h2 text-foreground font-bold">
          Where each package comes from
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {SELLERS.map((seller, index) => (
            <li
              key={seller.name}
              className="bg-card flex flex-col gap-1 rounded-xl border p-4"
            >
              <span className="text-muted-foreground text-small font-medium">
                Seller {index + 1}
              </span>
              <h3 className="text-foreground text-lg font-semibold">
                {seller.name}
              </h3>
              <p className="text-muted-foreground text-sm">{seller.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
