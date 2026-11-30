import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { trackMapCatalogueFromSource } from "@/lib/licensed-track-map"

const FILE = path.join(process.cwd(), "data", "track-maps.ts")

/** Reads data/track-maps.ts when that file is on disk. Missing file is an empty catalogue. */
export function loadTrackMapCatalogue(): Record<string, string> {
  if (!existsSync(FILE)) return {}
  return trackMapCatalogueFromSource(readFileSync(FILE, "utf8"))
}
