import type { TravelHubBullet } from "@/lib/travel-hub-section-blocks"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

export function JourneyStrip({
  id,
  title,
  steps
}: {
  id: string
  title: string
  steps: readonly TravelHubBullet[]
}) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={id} className="text-h2 scroll-mt-hub font-semibold">
        <span id={`${id}-title`}>{title}</span>
      </h2>
      <ol
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0"
        tabIndex={0}
        role="region"
        aria-label={title}
      >
        {steps.map((step, index) => (
          <li
            key={`${step.title ?? step.text}-${index}`}
            className="bg-card border-border w-[min(16.5rem,80vw)] shrink-0 snap-start rounded-lg border p-4 md:w-auto"
          >
            <p className="text-copper-700 text-[0.8125rem] font-semibold uppercase tracking-wider">
              {TRAVEL_HUB_UI.stepLabel(index + 1)}
            </p>
            <h3 className="text-lead mt-2 font-semibold leading-snug">
              {step.title ?? `Step ${index + 1}`}
            </h3>
            <TravelHubRichText source={step.text} className="mt-2" />
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground mt-2 text-[0.8125rem] md:hidden">
        {TRAVEL_HUB_UI.swipeSteps(steps.length)}
      </p>
    </section>
  )
}
