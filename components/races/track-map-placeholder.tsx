/**
 * Designed stand-in for a circuit whose layout is not drawn yet. A simple
 * line-and-dot motif in the brand copper, with a short note that the layout
 * is being drawn from open map data. No fake circuit shape and no official
 * graphic. The parent keeps the 16:9 frame.
 */
export function TrackMapPlaceholder() {
  return (
    <div
      data-track-map-placeholder=""
      className="bg-card absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-hidden px-4 py-2 text-center"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 120 64"
        className="text-copper-700 dark:text-copper-300 h-9 w-auto shrink-0 sm:h-10"
      >
        <path
          d="M10 48c10-28 22-40 42-40 13 0 22 7 25 18 2 9-3 15-11 15-6 0-10-4-9-10 0-6 5-10 12-9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="92" cy="36" r="3.5" fill="currentColor" />
      </svg>
      <p className="text-foreground text-sm font-semibold">
        Track map coming soon
      </p>
      <p className="text-muted-foreground text-xs leading-snug">
        We are drawing this layout from open map data.
      </p>
    </div>
  )
}
