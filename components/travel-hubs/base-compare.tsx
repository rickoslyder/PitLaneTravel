import type { TravelHubBullet } from "@/lib/travel-hub-section-blocks"
import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

export function BaseCompare({
  id,
  title,
  intro,
  options,
  footer
}: {
  id: string
  title: string
  intro?: string
  options: readonly TravelHubBullet[]
  footer?: string
}) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={id} className="text-h2 scroll-mt-hub font-semibold">
        <span id={`${id}-title`}>{title}</span>
      </h2>
      {intro ? (
        <TravelHubRichText source={intro} className="max-w-reading mt-3" />
      ) : null}
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {options.map((option, index) => (
          <article
            key={`${option.title ?? option.text}-${index}`}
            className="bg-card border-border rounded-lg border p-4"
          >
            <h3 className="text-lead font-semibold leading-snug">
              {option.title}
            </h3>
            <TravelHubRichText source={option.text} className="mt-2" />
          </article>
        ))}
      </div>
      {footer ? (
        <TravelHubRichText source={footer} className="max-w-reading mt-4" />
      ) : null}
    </section>
  )
}
