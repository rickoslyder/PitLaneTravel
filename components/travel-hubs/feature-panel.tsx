import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

export function FeaturePanel({
  id,
  title,
  body
}: {
  id: string
  title: string
  body: string
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card border-border rounded-lg border p-5"
    >
      <h2 id={id} className="text-h3 scroll-mt-hub font-semibold">
        <span id={`${id}-title`}>{title}</span>
      </h2>
      <TravelHubRichText source={body} className="mt-3 space-y-3" />
    </section>
  )
}
