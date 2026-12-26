import { ApiError, errors } from "@/lib/api/v1/errors"
import type { CompanionErrorPublic } from "@/lib/companion/errors"

/** A reader's `unavailable` result as an API error. */
export function unavailableError(error: CompanionErrorPublic): ApiError {
  if (error._tag === "CompanionNotFoundError") {
    return new ApiError({
      code: "not_found",
      message: error.humanMessage,
      nextAction: error.nextAction
    })
  }
  return errors.feedUnavailable(error.humanMessage, error.nextAction)
}
