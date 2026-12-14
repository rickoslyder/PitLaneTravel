export const NEWSLETTER_POSTAL_ADDRESS_LINES = [
  "Richard Bankole",
  "Pit Lane Travel",
  "447 Sutter St",
  "Ste 506 - 1160",
  "San Francisco, CA 94108"
] as const

export const NEWSLETTER_POSTAL_ADDRESS =
  NEWSLETTER_POSTAL_ADDRESS_LINES.join("\n")

export const NEWSLETTER_RESEND_DAILY_CAP = 100
export const NEWSLETTER_RESEND_MONTHLY_CAP = 3000
export const NEWSLETTER_PLAN_WARNING_THRESHOLD = 80

export const newsletterConfig = {
  postalAddressLines: NEWSLETTER_POSTAL_ADDRESS_LINES,
  postalAddress: NEWSLETTER_POSTAL_ADDRESS,
  resendPlanLimits: {
    dailyCap: NEWSLETTER_RESEND_DAILY_CAP,
    monthlyCap: NEWSLETTER_RESEND_MONTHLY_CAP,
    warningThreshold: NEWSLETTER_PLAN_WARNING_THRESHOLD
  }
} as const
