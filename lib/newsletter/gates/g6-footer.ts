/*
<ai_context>
Gate 6 — legal footer complete. The footer must carry the sender identity
(PitLane Travel), a real postal address (not the placeholder), a visible
unsubscribe link, a preferences link and a reason-for-receiving line. Fails
when the postal address is still the placeholder or any element is missing.
</ai_context>
*/

import { gateFail, gatePass, type GateResult } from "./types"

export const GATE_FOOTER = "g6_footer"
export const POSTAL_ADDRESS_PLACEHOLDER = "[POSTAL ADDRESS PENDING]"

export interface FooterContent {
  senderName?: string | null
  postalAddress?: string | null
  unsubscribeUrl?: string | null
  preferencesUrl?: string | null
  reasonLine?: string | null
}

export function checkFooter(footer: FooterContent): GateResult {
  const problems: string[] = []

  const senderName = (footer.senderName ?? "").trim()
  if (!senderName) {
    problems.push("missing sender identity")
  } else if (!senderName.includes("PitLane Travel")) {
    problems.push("sender identity is not PitLane Travel")
  }

  const postalAddress = (footer.postalAddress ?? "").trim()
  if (!postalAddress) {
    problems.push("missing postal address")
  } else if (postalAddress === POSTAL_ADDRESS_PLACEHOLDER) {
    problems.push("postal address is still the placeholder")
  }

  if (!(footer.unsubscribeUrl ?? "").trim()) {
    problems.push("missing unsubscribe link")
  }
  if (!(footer.preferencesUrl ?? "").trim()) {
    problems.push("missing preferences link")
  }
  if (!(footer.reasonLine ?? "").trim()) {
    problems.push("missing reason-for-receiving line")
  }

  if (problems.length > 0) {
    return gateFail(
      GATE_FOOTER,
      { problems },
      `footer incomplete: ${problems.join("; ")}`
    )
  }
  return gatePass(GATE_FOOTER, { postalAddress })
}
