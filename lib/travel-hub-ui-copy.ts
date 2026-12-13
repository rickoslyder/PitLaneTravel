export const TRAVEL_HUB_UI = {
  findCircuit: "Find a circuit or city",
  allSeries: "All series",
  allRegions: "All regions",
  withTravelNotes: "With travel notes",
  travelNotes: "Travel notes",
  travelNotesToCome: "Notes pending",
  notAddedYet: "Not added yet.",
  notListedYet: "Not listed yet",
  journeyTimeNotListed: "Journey time not listed yet",
  journeyTimesPending: "Official journey times have not been published.",
  officialTravelPending: "Official travel information has not been added yet.",
  seriesNotListed: "Series not listed yet",
  filtersButton: (count: number) =>
    count > 0 ? `Filters (${count})` : "Filters",

  applyFilters: "Apply",
  close: "Close",
  filtersTitle: "Filters",
  filtersHint: "Choose region, series, travel notes and view.",
  clusterTitle: (count: number) => `${count} circuits close together`,
  showOnEuropeMap: "Show the Europe map",
  outsideFilters: "Outside your filters",
  racedIn2026: "Raced in 2026",
  racedIn2026Sr: ". No later race is listed on PitLane Travel yet.",
  jumpToRegion: "Jump to a region",
  solidPin: "Solid pin: travel notes",
  ringPin: "Ring: notes pending",
  locatorCaption: "For location only. Not for navigation.",
  dashedLinesCaption:
    "Dashed lines show direction, not routes. Distances are as listed.",
  officialTravel: "Official travel page",
  officialVisitor: "Official visitor information",
  officialTransport: "Official transport information",
  circuitGuide: "Circuit guide",
  clearFilters: "Clear filters",
  noFilterMatches: "No circuits match these filters.",
  noPickerMatches: (query: string) => `No circuits match “${query}”.`,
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
  moreAirports: (count: number) =>
    count === 1 ? "1 more airport" : `${count} more airports`,
  mapCredit: "Map: Natural Earth (public domain)",
  mapCreditHref: "https://www.naturalearthdata.com/about/terms-of-use/",
  airportCredit: "Airports: OurAirports (public domain)",
  airportCreditHref: "https://ourairports.com/data/",
  airportNotesPending: "Airport notes for this circuit are being checked.",
  stayNotesPending: "Where-to-stay notes for this circuit are being written.",
  transportNotesPending:
    "Transport notes for this circuit are being researched.",
  researchedOrWritten: "are still being researched.",
  beingChecked: "Airport notes for this circuit are being checked."
} as const
