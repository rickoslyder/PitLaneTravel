import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { siteCopy } from "@/config/site-copy"

/** Who the buyer pays, stated before the questions. */
export function TrustPanel({ packagesLive }: { packagesLive: boolean }) {
  const answer = siteCopy(packagesLive).faqPlanning.find(
    item => item.question === "Who am I buying from?"
  )!.answer
  return (
    <aside className="hp-trust" aria-labelledby="buying-title" id="buying">
      <div className="hp-trust-head">
        <p className="rg-eyebrow">Who you&apos;re buying from</p>
        <h2 className="rg-h2" id="buying-title">
          {packagesLive
            ? "Who you pay for tickets"
            : "PitLane Travel doesn't sell tickets"}
        </h2>
      </div>
      <div className="hp-trust-body">
        <p>
          {answer}
          {packagesLive
            ? null
            : " That is the circuit's official box office or an authorised seller."}
        </p>
        <p className="rg-small">
          Every ticket line names the seller and the date its status was
          checked.
        </p>
        <Link className="rg-link hp-arrow" href="/faq">
          More about tickets and ticket status
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </aside>
  )
}
