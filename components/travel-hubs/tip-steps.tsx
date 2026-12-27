import type { TravelHubBullet } from "@/lib/travel-hub-section-blocks"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

export function TipSteps({
  id,
  title,
  steps
}: {
  id: string
  title: string
  steps: readonly TravelHubBullet[]
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-h2 scroll-mt-hub font-semibold">
        {title}
      </h2>
      <ol
        className={`mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:overflow-visible sm:pb-0 ${
          steps.length > 3
            ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            : "sm:grid-cols-3"
        }`}
        tabIndex={0}
        aria-label={`${title} steps`}
      >
        {steps.map((step, index) => (
          <li
            key={`${step.title ?? step.text}-${index}`}
            className="bg-card border-border w-[min(16.5rem,80vw)] shrink-0 snap-start rounded-lg border p-4 sm:w-auto"
          >
            <p className="text-brand-text text-small font-semibold uppercase tracking-wider">
              {TRAVEL_HUB_UI.stepLabel(index + 1)}
            </p>
            <h3 className="text-lead mt-2 font-semibold leading-snug">
              {step.title ?? `Step ${index + 1}`}
            </h3>
            <TravelHubRichText source={step.text} className="mt-2" />
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground text-small mt-2 sm:hidden">
        {TRAVEL_HUB_UI.swipeSteps(steps.length)}
      </p>
    </section>
  )
}
