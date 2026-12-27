import { db } from "@/db/db"
import { NextResponse } from "next/server"
import { verifyCronRequest } from "@/lib/cron"
import {
  fetchCurrencyDocument,
  markCurrencyFetchFailure,
  upsertCurrencyRate
} from "@/lib/cron/currency-rates"
import { buildFxRefreshPlan, collectFxRates } from "@/lib/cron/fx-refresh"

export async function GET(req: Request) {
  const denied = verifyCronRequest(req)
  if (denied) return denied

  try {
    // One document per base currency covers every pair for that base: the
    // ticket-page currencies plus every race-hosting currency.
    const plan = buildFxRefreshPlan()
    const { rates, failedBases, missingPairs } = await collectFxRates(
      plan,
      fetchCurrencyDocument
    )

    const at = new Date()
    await db.transaction(async tx => {
      for (const rate of rates) {
        await upsertCurrencyRate(tx, { ...rate, at })
      }
    })

    // A failed base keeps its last good rates and their original timestamps.
    // Only the error text is recorded, so readers can still see their age.
    for (const failure of failedBases) {
      console.error(
        `Exchange rates failed for ${failure.base}:`,
        failure.reason
      )
      try {
        await markCurrencyFetchFailure(db, failure.base, failure.reason)
      } catch (dbError) {
        console.error("Failed to update error status:", dbError)
      }
    }
    if (missingPairs.length > 0) {
      console.error(
        "Exchange rates missing from the provider:",
        missingPairs.map(p => `${p.fromCurrency}-${p.toCurrency}`).join(", ")
      )
    }

    const summary = {
      updated: rates.length,
      failedBases: failedBases.map(f => f.base),
      missingPairs: missingPairs.map(p => `${p.fromCurrency}-${p.toCurrency}`)
    }

    if (failedBases.length > 0) {
      // Surface the partial failure to the cron monitor. The rates that did
      // refresh were already stored above.
      return NextResponse.json(
        { error: "Some exchange rates could not be updated", ...summary },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Exchange rates updated successfully",
      ...summary
    })
  } catch (error) {
    console.error("Error updating exchange rates:", error)
    return NextResponse.json(
      { error: "Failed to update exchange rates" },
      { status: 500 }
    )
  }
}

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
