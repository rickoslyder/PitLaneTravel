export const TRAVEL_HUB_UI = {
  findCircuit: "Find a circuit or city",
  allSeries: "All series",
  allRegions: "All regions",
  withTravelNotes: "With travel notes",
  travelNotes: "Travel notes",
  travelNotesToCome: "Travel notes to come",
  notAddedYet: "Not added yet.",
  notListedYet: "Not listed yet",
  journeyTimeNotListed: "Journey time not listed yet",
  journeyTimesPending: "Official journey times have not been published.",
  officialTravelPending: "Official travel information has not been added yet.",
  seriesNotListed: "Series not listed yet",
  filtersButton: (count: number) =>
    count > 0 ? `Filters (${count})` : "Filters",

  racedIn2026: "Raced in 2026",
  round2026: "2026 round",
  jumpToRegion: "Jump to a region",
  solidPin: "Solid pin: travel notes ready",
  ringPin: "Ring: travel notes to come",
  locatorCaption: "For finding the circuit, not for directions.",
  officialTravel: "Official travel information",
  officialVisitor: "Official visitor information",
  officialTransport: "Official transport information",
  circuitPage: "Circuit page",
  clearFilters: "Clear filters",
  noFilterMatches: "No circuits match these filters.",
  noPickerMatches: (query: string) => `No circuits or cities match ‘${query}’`,
  showingCount: (shown: number, total: number) =>
    shown === 1
      ? `Showing 1 of ${total} circuits`
      : `Showing ${shown} of ${total} circuits`,
  notesCount: (ready: number, total: number) =>
    `${ready} of ${total} with travel notes`,
  showAll: (total: number) =>
    total === 1 ? "Show 1 circuit" : `Show all ${total} circuits`,
  stepLabel: (step: number) => `Step ${step}`,
  swipeSteps: (count: number) => {
    if (count <= 1) return "Swipe to see the step."
    if (count === 2) return "Swipe to see both steps."
    return `Swipe to see all ${count} steps.`
  },
  mapCredit: "Map: Natural Earth (public domain)",
  mapCreditHref: "https://www.naturalearthdata.com/about/terms-of-use/",
  airportNotesPending:
    "Airport notes for this circuit are still being researched.",
  stayNotesPending: "Stay notes for this circuit are still being researched.",
  transportNotesPending:
    "Transport notes for this circuit are still being researched.",
  researchedOrWritten: "are still being researched.",
  beingChecked: "Airport notes for this circuit are being checked."
} as const
