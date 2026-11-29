import { parseMarkdownBullets } from "@/lib/travel-hub-section-blocks"
import { TravelHubRichText } from "@/components/travel-hubs/travel-hub-rich-text"

export function NextSteps({
  id = "next",
  title,
  body
}: {
  id?: string
  title: string
  body: string
}) {
  const items = parseMarkdownBullets(body)
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={id} className="text-h2 scroll-mt-hub font-semibold">
        <span id={`${id}-title`}>{title}</span>
      </h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {items.map((item, index) => (
          <li
            key={`${item.title ?? item.text}-${index}`}
            className="bg-card border-border rounded-lg border p-4"
          >
            <p className="text-copper-700 text-[0.8125rem] font-semibold uppercase tracking-wider">
              {index + 1}
            </p>
            <h3 className="mt-1 font-semibold leading-snug">
              {item.title ?? `Next step ${index + 1}`}
            </h3>
            <TravelHubRichText
              source={item.title ? item.text : item.text}
              className="mt-2"
            />
          </li>
        ))}
      </ol>
    </section>
  )
}
