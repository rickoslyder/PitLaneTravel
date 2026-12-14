/*
<ai_context>
Gate 4 — leak scan clean. Thin gate adapter over the scan in
lib/newsletter/leak-scan.ts (the forbidden-pattern denylist plus the house-style
date and distance checks). Fails on any finding.
</ai_context>
*/

import {
  scanNewsletter,
  scanForLeaks,
  type LeakFinding,
  type LeakScanFields
} from "@/lib/newsletter/leak-scan"
import { gateFail, gatePass, type GateResult } from "./types"

export const GATE_LEAK_SCAN = "g4_leak_scan"

export type { LeakFinding, LeakScanFields } from "@/lib/newsletter/leak-scan"
export { scanForLeaks } from "@/lib/newsletter/leak-scan"

export function checkLeakScan(fields: LeakScanFields): GateResult {
  const findings = scanNewsletter(fields)
  if (findings.length > 0) {
    return gateFail(
      GATE_LEAK_SCAN,
      { findings },
      `${findings.length} leak(s) found in the rendered email`
    )
  }
  return gatePass(GATE_LEAK_SCAN, { fieldsScanned: 6 })
}
