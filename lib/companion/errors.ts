/**
 * Tagged domain errors for the companion layer.
 *
 * `humanMessage` is safe to show to a visitor or an alert subscriber. It never
 * carries a stack trace, a provider error, or a file path. `detail` is for
 * logs only and must not be rendered.
 */

export const COMPANION_ERROR_TAGS = [
  "CompanionValidationError",
  "CompanionNotFoundError",
  "CompanionUnresolvedCountryError",
  "CompanionStaleRecordError",
  "CompanionBridgeError",
  "CompanionFeedUnavailableError"
] as const

export type CompanionErrorTag = (typeof COMPANION_ERROR_TAGS)[number]

export type CompanionError = {
  readonly _tag: CompanionErrorTag
  readonly humanMessage: string
  readonly nextAction: string
  /** Internal diagnostics for logs. Never render this to a visitor. */
  readonly detail: string
}

export type CompanionErrorPublic = Pick<
  CompanionError,
  "_tag" | "humanMessage" | "nextAction"
>

function make(
  tag: CompanionErrorTag,
  humanMessage: string,
  nextAction: string,
  detail: string
): CompanionError {
  return { _tag: tag, humanMessage, nextAction, detail }
}

export const companionErrors = {
  validation: (subject: string, detail: string): CompanionError =>
    make(
      "CompanionValidationError",
      "We could not read this travel information right now.",
      "Try again later. If it keeps happening, contact support.",
      `${subject}: ${detail}`
    ),
  notFound: (kind: string, key: string): CompanionError =>
    make(
      "CompanionNotFoundError",
      "We do not have a travel companion page for that place yet.",
      "Pick another country or circuit, or check the race page for the basics.",
      `${kind} not found: ${key}`
    ),
  unresolvedCountry: (input: string): CompanionError =>
    make(
      "CompanionUnresolvedCountryError",
      "We could not tell which country that is.",
      "Choose a country from the list.",
      `unresolved country input: ${JSON.stringify(input)}`
    ),
  staleRecord: (subject: string, reviewBy: string): CompanionError =>
    make(
      "CompanionStaleRecordError",
      "This travel information is waiting for a fresh check.",
      "Confirm the details with the official source before you travel.",
      `${subject} passed review_by ${reviewBy}`
    ),
  /** A currency code the exchange-rate feed does not cover. */
  unsupportedCurrency: (code: string): CompanionError =>
    make(
      "CompanionNotFoundError",
      "We do not cover that currency yet.",
      "Choose a currency from the list, or check the rate with your bank or card provider.",
      `currency not supported: ${JSON.stringify(code)}`
    ),
  /**
   * A live feed (weather or exchange rates) could not be read, or its data is
   * too old to show. Pages hide the panel or show this message; they never
   * show an unlabelled guess.
   */
  feedUnavailable: (feed: string, detail: string): CompanionError =>
    make(
      "CompanionFeedUnavailableError",
      "We could not load this live information right now.",
      "Check the official source or your provider before you travel, then try again later.",
      `${feed}: ${detail}`
    ),
  bridge: (subject: string, detail: string): CompanionError =>
    make(
      "CompanionBridgeError",
      "We could not load the plug and voltage details right now.",
      "Check the local plug type with the official source before you travel.",
      `${subject}: ${detail}`
    )
}

export function isCompanionError(value: unknown): value is CompanionError {
  if (typeof value !== "object" || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate._tag === "string" &&
    (COMPANION_ERROR_TAGS as readonly string[]).includes(candidate._tag) &&
    typeof candidate.humanMessage === "string" &&
    typeof candidate.nextAction === "string"
  )
}

/** The only shape that may cross to a visitor or subscriber. */
export function toPublicError(error: CompanionError): CompanionErrorPublic {
  return {
    _tag: error._tag,
    humanMessage: error.humanMessage,
    nextAction: error.nextAction
  }
}

/**
 * Thrown by loaders that fail loudly. Carries the tagged error so callers can
 * narrow with `isCompanionError(err.companion)`.
 */
export class CompanionFailure extends Error {
  readonly companion: CompanionError
  constructor(companion: CompanionError) {
    super(`${companion._tag}: ${companion.detail}`)
    this.name = "CompanionFailure"
    this.companion = companion
  }
}
