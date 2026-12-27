import { measured } from "@/components/units/measure"
import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SectionHead } from "@/components/home/section-head"
import { HOME_CIRCUITS_PROVISIONAL_NOTE } from "@/content/home-circuits"
import type { HomeCircuitEntry } from "@/lib/home-circuits"
import { withSmallCandidates } from "@/lib/optimized-image-srcset"

/** The phone thumbnail is 104 px square, so 1x to 3x is 104 to 312 px. */
export const CIRCUIT_THUMB_SMALL_WIDTHS = [256, 384] as const
export const CIRCUIT_THUMB_SIZES =
  "(min-width: 1024px) 395px, (min-width: 640px) 100vw, 104px"

export function CircuitsFeature({
  circuits
}: {
  circuits: readonly HomeCircuitEntry[]
}) {
  if (circuits.length === 0) return null
  return (
    <section
      id="circuits"
      className="hp-section hp-circuits"
      aria-labelledby="circuits-title"
    >
      <div className="rg-wrap">
        <SectionHead
          eyebrow="Circuits"
          title="Three circuits worth a trip"
          titleId="circuits-title"
          lead="What the track is like to watch from, and how to get in and out."
        />
        <div className="hp-circuit-grid">
          {circuits.map(circuit => (
            <article key={circuit.slug} className="hp-circuit">
              <div className="hp-circuit-media">
                {circuit.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={circuit.photo.src}
                    srcSet={withSmallCandidates(
                      circuit.photo.src,
                      circuit.photo.srcSet,
                      CIRCUIT_THUMB_SMALL_WIDTHS
                    )}
                    sizes={CIRCUIT_THUMB_SIZES}
                    width={768}
                    height={432}
                    alt={circuit.photo.alt}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="hp-plate">
                    <span className="hp-plate-rule" aria-hidden="true" />
                    <span className="hp-plate-name">{circuit.name}</span>
                  </div>
                )}
                {circuit.photo ? (
                  <PhotoAttribution>
                    <p>
                      Photo:{" "}
                      <a href={circuit.photo.sourceUrl}>
                        {circuit.photo.author}
                      </a>
                      ,{" "}
                      <a href={circuit.photo.licenceUrl} rel="license">
                        {circuit.photo.licence}
                      </a>{" "}
                      (cropped), via{" "}
                      <a href={circuit.photo.sourceUrl}>Wikimedia Commons</a>
                    </p>
                  </PhotoAttribution>
                ) : null}
              </div>
              <div className="hp-circuit-text">
                <p className="rg-eyebrow">{circuit.location}</p>
                <h3 className="rg-h3">{circuit.name}</h3>
                <p className="hp-circuit-desc">{circuit.description}</p>
              </div>
              <dl className="hp-facts">
                {circuit.facts.map(fact => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{measured(fact.value)}</dd>
                  </div>
                ))}
              </dl>
              <div className="hp-links">
                <Link
                  className="rg-link hp-arrow"
                  href={`/circuits/${circuit.slug}/grandstands`}
                  aria-label={`Grandstand guide: ${circuit.name}`}
                >
                  Grandstand guide
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                {circuit.race ? (
                  <Link className="rg-link hp-arrow" href={circuit.race.href}>
                    {circuit.race.name}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
        <p className="rg-small hp-note">{HOME_CIRCUITS_PROVISIONAL_NOTE}</p>
      </div>
    </section>
  )
}
