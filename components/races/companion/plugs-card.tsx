import type { RacePlugPracticalities } from "@/lib/companion/plugs"
import { ADAPTER_ORIGINS } from "@/lib/companion/plug-guidance"
import { joinWithAnd } from "@/lib/companion/format"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { CompanionCard, CompanionPill, Freshness } from "./companion-parts"

/** Sockets are drawn in a fixed box so the page never shifts as they load. */
export const PLUG_SOCKET_SIZE = { width: 96, height: 96 } as const
export const PLUG_PAIR_SIZE = { width: 176, height: 96 } as const

/** `230 V` or `120 V or 230 V`, from the normalised voltages. */
export function describeVoltage(plugs: RacePlugPracticalities): string {
  return `${plugs.voltage.nominal_v.join(" or ")} V`
}

export function describeFrequency(plugs: RacePlugPracticalities): string {
  return `${plugs.frequency.hz.join(" or ")} Hz`
}

/**
 * Plugs and power for the host country: our own socket diagrams, the local
 * voltage and frequency, and what a traveller from the UK, US or EU needs.
 * Where the two published readings of a country's sockets disagree, the
 * affected origins carry a "confirm before you travel" label.
 */
export function PlugsCard({
  plugs,
  countryName
}: {
  plugs: RacePlugPracticalities
  countryName: string
}) {
  const types = plugs.plug_types
  const disputed = new Set(plugs.verification.adapter_guidance_disputed_origins)
  const check = plugs.verification.cross_check
  const letters = types.map(type => type.letter)
  return (
    <CompanionCard id="plugs" title="Plugs and power">
      <p className="rc-lede" data-companion-power="">
        {countryName} uses Type {joinWithAnd(letters)} sockets at{" "}
        <strong>{describeVoltage(plugs)}</strong> and{" "}
        <strong>{describeFrequency(plugs)}</strong>.
      </p>
      <ul className="rc-plugs" aria-label="Socket types">
        {types.map(type => (
          <li key={type.letter} className="rc-plug">
            <span className="rc-plug-tile">
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size SVG drawings served from /public */}
              <img
                src={type.diagrams.socket}
                alt={`Type ${type.letter} socket, seen from the front`}
                width={PLUG_SOCKET_SIZE.width}
                height={PLUG_SOCKET_SIZE.height}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="rc-plug-name">Type {type.letter}</span>
          </li>
        ))}
      </ul>
      <ul className="rc-origins" data-companion-adapters="">
        {ADAPTER_ORIGINS.map(origin => {
          const line = plugs.by_origin[origin]
          const [label, ...rest] = line.headline.split(": ")
          // The dispute sentence has its own label; keep the line to the advice.
          const advice = rest
            .join(": ")
            .replace(
              / Sources disagree on the local sockets, so confirm before you travel\.$/,
              ""
            )
          return (
            <li key={origin} data-origin={origin}>
              <strong>{label}:</strong> {advice}
              {disputed.has(origin) ? (
                <>
                  {" "}
                  <CompanionPill tone="warn">
                    Confirm before you travel
                  </CompanionPill>
                </>
              ) : null}
            </li>
          )
        })}
      </ul>
      <MoreDisclosure
        label="plug and socket diagrams"
        summary="Show plugs and sockets side by side"
        name="plug-pairs"
      >
        <ul className="rc-pairs">
          {types.map(type => (
            <li key={type.letter}>
              <span className="rc-plug-tile" data-wide="">
                {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size SVG drawings served from /public */}
                <img
                  src={type.diagrams.pair}
                  alt={`Type ${type.letter} socket and plug side by side`}
                  width={PLUG_PAIR_SIZE.width}
                  height={PLUG_PAIR_SIZE.height}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <p>
                <strong>Type {type.letter}.</strong> {type.note ?? ""}
              </p>
            </li>
          ))}
        </ul>
        {disputed.size > 0 && check?.note ? (
          <p className="rc-note" data-companion-dispute="">
            {check.note}
          </p>
        ) : null}
      </MoreDisclosure>
      <Freshness day={plugs.verified_at} sources={plugs.sources} />
    </CompanionCard>
  )
}
