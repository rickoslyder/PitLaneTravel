import type { CircuitRouteGraphic as RouteGraphic } from "@/data/circuit-route-graphics"

/**
 * A schematic route from an airport to the circuit. The labels and the
 * note are HTML text beside the drawn line, so they wrap and stay readable
 * instead of shrinking with the image at narrow widths.
 */
export function CircuitRouteGraphic({
  graphic,
  creditHtml
}: {
  graphic: RouteGraphic
  creditHtml: string
}) {
  return (
    <figure className="max-w-reading min-w-0">
      <div className="bg-copper-50 text-copper-700 rounded-lg border px-5 py-6 sm:p-8">
        <p className="text-xs font-semibold uppercase leading-4 tracking-[0.2em]">
          {graphic.eyebrow}
        </p>
        <p className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
          {graphic.title}
        </p>
        <p className="text-copper-800 mt-2 text-sm leading-6">
          {graphic.subtitle}
        </p>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 600 120"
          className="mt-6 h-auto w-full"
        >
          <path
            d="M 40 80 C 140 20, 240 120, 330 70 S 500 20, 560 60"
            fill="none"
            className="stroke-copper-700"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 10"
          />
          <circle
            cx="40"
            cy="80"
            r="9"
            className="fill-copper-50 stroke-copper-700"
            strokeWidth="3"
          />
          <circle cx="40" cy="80" r="3" className="fill-copper-700" />
          <circle cx="300" cy="72" r="4" className="fill-copper-300" />
          <circle
            cx="560"
            cy="60"
            r="9"
            className="fill-copper-50 stroke-copper-700"
            strokeWidth="3"
          />
          <circle cx="560" cy="60" r="3" className="fill-copper-700" />
        </svg>
        <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          <p className="text-xs font-semibold uppercase leading-5 tracking-[0.12em]">
            {graphic.from}
          </p>
          <p className="text-xs font-semibold uppercase leading-5 tracking-[0.12em] sm:text-right">
            {graphic.to}
          </p>
        </div>
        <p className="text-copper-800 mt-3 text-xs leading-5">{graphic.note}</p>
      </div>
      <figcaption
        className="attribution pt-1"
        dangerouslySetInnerHTML={{ __html: creditHtml }}
      />
    </figure>
  )
}
