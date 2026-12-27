import { PhotoAttribution } from "@/components/photos/photo-attribution"
import type { RaceExperience } from "@/lib/race-experience"
import { MoreDisclosure } from "./more-disclosure"
import { InlineText } from "@/components/races/inline-text"
import { RaceGuideSection } from "./race-guide-section"

/**
 * "What it's like": the ink band. The sketch is the page's one moment of
 * feeling; the three things are sourced. Photographs come from the race's
 * own licensed set and are never the hero photograph.
 */
export function RaceExperienceBand({
  experience
}: {
  experience: RaceExperience
}) {
  return (
    <RaceGuideSection id="experience" title="What it's like" tone="ink">
      <p className="rg-sketch" data-race-sketch="">
        <InlineText text={experience.sketch} />
      </p>
      {experience.photos.length > 0 ? (
        <MoreDisclosure
          label="photos"
          summary={
            experience.photos.length === 1 ? "Show the photo" : undefined
          }
          count={experience.photos.length}
          name="experience-photos"
        >
          <div className="rg-essay" data-race-essay="">
            {experience.photos.map((photo, index) => (
              <figure key={photo.src}>
                <div className="rg-ph relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized licensed files */}
                  <img
                    src={photo.src}
                    srcSet={photo.srcSet}
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    width={photo.width}
                    height={photo.height}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <PhotoAttribution>
                    <a
                      href={photo.creditHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-essay-credit={index}
                    >
                      {photo.credit}
                    </a>
                  </PhotoAttribution>
                </div>
                {photo.caption ? (
                  <figcaption>{photo.caption}</figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        </MoreDisclosure>
      ) : null}
      <div className="rg-three" data-race-three-things="">
        {experience.things.map((thing, index) => (
          <div key={thing.title}>
            <span className="rg-n" aria-hidden="true">
              {index + 1}
            </span>
            <h3 className="rg-h3">{thing.title}</h3>
            <p>{thing.text}</p>
            {thing.source ? (
              <p className="mt-2 text-sm">
                <a
                  href={thing.source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  {thing.source.label}
                </a>
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </RaceGuideSection>
  )
}
