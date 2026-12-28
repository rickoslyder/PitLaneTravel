import type { Country, PracticalityNote } from "@/lib/companion/schemas"
import type { CompanionRate } from "@/lib/companion/race-companion"
import { currencyUnit, formatCompanionTimestamp } from "@/lib/companion/format"
import { FX_SOURCE } from "@/lib/companion/weather-fx"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { measured } from "@/components/units/measure"
import { CompanionCard, CompanionPill, Freshness } from "./companion-parts"

/** `1.1700` as `1.17`, `0.4801` as `0.480`: enough digits to be useful. */
export function shortRate(rate: number): string {
  return rate >= 1 ? rate.toFixed(2) : rate.toPrecision(3)
}

/**
 * Host currency, how people pay, and cached exchange rates from the three home
 * currencies. A rate carries its provider and the time it was fetched; one that
 * is more than a day and a half old says so. A rate that cannot be read is left
 * out, and with no rates the card still shows the currency and payment norms.
 */
export function MoneyCard({
  country,
  rates,
  notes
}: {
  country: Country
  rates: CompanionRate[]
  notes: PracticalityNote[]
}) {
  const norms = country.payment_norms ?? []
  const oldest = rates.reduce<CompanionRate | null>(
    (found, rate) =>
      !found || rate.fetched_at < found.fetched_at ? rate : found,
    null
  )
  const anyStale = rates.some(rate => rate.stale)
  return (
    <CompanionCard id="money" title="Money and exchange rates">
      <p className="rc-lede" data-companion-currency="">
        The local currency is the <strong>{country.currency.name}</strong> (
        {country.currency.symbol}, {country.currency.code}).
      </p>
      {rates.length > 0 && oldest ? (
        <>
          <ul className="rc-rates" data-companion-rates="">
            {rates.map(rate => (
              <li key={rate.base_currency} data-base={rate.base_currency}>
                <span>{currencyUnit(rate.base_currency)}</span>
                <span aria-hidden="true">≈</span>
                <strong>
                  {country.currency.symbol}
                  {shortRate(rate.rate)}
                </strong>
                {rate.stale ? (
                  <CompanionPill tone="warn">Old rate</CompanionPill>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="rc-fresh" data-companion-freshness="">
            <span>
              Updated{" "}
              <time dateTime={oldest.fetched_at}>
                {formatCompanionTimestamp(oldest.fetched_at)}
              </time>
            </span>
            <span aria-hidden="true">·</span>
            <span>Source:</span>
            <a
              href={FX_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rc-source"
            >
              {FX_SOURCE.name}
            </a>
          </p>
          <p className="rc-note">
            {anyStale
              ? "Some rates are more than a day and a half old and may be out of date. "
              : ""}
            Your bank or card rate will differ.
          </p>
        </>
      ) : null}
      {notes.map(note => (
        <div key={note.id} className="rc-aside" data-companion-note={note.kind}>
          <h4>{note.title}</h4>
          <p>{measured(note.body)}</p>
          <Freshness day={note.verified_at} sources={note.sources} />
        </div>
      ))}
      {norms.length > 0 ? (
        <MoreDisclosure
          label="how people pay"
          summary={`Show how people pay in ${country.name} (${norms.length})`}
          name="payment-norms"
        >
          <ul className="rc-list" data-companion-payment="">
            {norms.map(norm => (
              <li key={norm}>{norm}</li>
            ))}
          </ul>
          <Freshness day={country.verified_at} />
        </MoreDisclosure>
      ) : null}
    </CompanionCard>
  )
}
