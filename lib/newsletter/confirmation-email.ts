import "server-only"

import type { SelectNlSubscriber } from "@/db/schema/newsletter-schema"

export interface ConfirmationEmailSender {
  sendConfirmationEmail(
    subscriber: SelectNlSubscriber,
    rawToken: string
  ): Promise<void>
}

export class ConfirmationEmailNotWiredError extends Error {
  constructor() {
    super("Newsletter confirmation email sender is not wired")
    this.name = "ConfirmationEmailNotWiredError"
  }
}

export const unconfiguredConfirmationEmailSender: ConfirmationEmailSender = {
  async sendConfirmationEmail() {
    throw new ConfirmationEmailNotWiredError()
  }
}

export type NoopConfirmationEmailLogger = (
  event: "newsletter_confirmation_email_noop",
  metadata: {
    subscriberId: string
    status: SelectNlSubscriber["status"]
  }
) => void

export function createNoopConfirmationEmailSender(
  logger: NoopConfirmationEmailLogger = (event, metadata) => {
    console.info(event, metadata)
  }
): ConfirmationEmailSender {
  return {
    async sendConfirmationEmail(subscriber) {
      logger("newsletter_confirmation_email_noop", {
        subscriberId: subscriber.id,
        status: subscriber.status
      })
    }
  }
}

export async function sendConfirmationEmail(
  subscriber: SelectNlSubscriber,
  rawToken: string,
  sender: ConfirmationEmailSender = unconfiguredConfirmationEmailSender
): Promise<void> {
  await sender.sendConfirmationEmail(subscriber, rawToken)
}
