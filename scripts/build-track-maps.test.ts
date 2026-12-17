import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { TRACK_MAPS, type TrackMapRecord } from "@/data/track-maps"
import {
  MIN_DRAWING_COMMANDS,
  REQUIRED_SLUGS,
  isDirectCliExecution,
  mergeCatalogue,
  parseOnly,
  passesChecks,
  renderCatalogue,
  renderSvg,
  runCli,
  type BuildOutcome,
  type CircuitJob,
  type RunOptions
} from "./build-track-maps"

/** On `REQUIRED_SLUGS`, so a run must draw it or exit non-zero. */
const REQUIRED = "silverstone-circuit"
/** Drawn when it can be, but never required. */
const OPTIONAL = "brands-hatch"

/** A drawing in the shape the script renders, with `commands` line commands. */
function drawing(title: string, commands = MIN_DRAWING_COMMANDS + 2): string {
  const points = Array.from({ length: commands }, (_, index) => [
    (100 + index * 60).toFixed(1),
    (120 + ((index * 97) % 600)).toFixed(1)
  ])
  const line = points
    .map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`)
    .join("")
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" role="img">
  <title>${title}</title>
  <style>
    .trace { fill: none; stroke: #8B5A2E; stroke-linecap: round; stroke-linejoin: round; }
  </style>
  <path class="trace" d="${line}Z" stroke-width="20"/>
</svg>
`
}

function job(slug: string): CircuitJob {
  return {
    slug,
    name: slug,
    latitude: 0,
    longitude: 0,
    radius: 3200,
    relationIds: [],
    wayIds: []
  }
}

/** Every circuit a full run draws: each required one, then the optional one. */
const allJobs = (): CircuitJob[] => [
  ...REQUIRED_SLUGS.map(job),
  job(OPTIONAL)
]

type TestRecord = TrackMapRecord & { source: "openstreetmap" }

function record(slug: string, name: string, note = "old"): TestRecord {
  return {
    slug,
    name,
    src: `/images/track-maps/${slug}.svg`,
    author: "OpenStreetMap contributors",
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    sourceUrl: "https://www.openstreetmap.org/relation/1",
    note,
    source: "openstreetmap",
    usedOn: [{ href: `/circuits/${slug}`, name: "the circuit guide" }]
  }
}

type Drawn = Extract<BuildOutcome, { kind: "ok" }>

/** A fetch that produced `svg`, or a full drawing when it is left out. */
function drawn(slug: string, name: string, svg = drawing(name)): Drawn {
  return {
    kind: "ok",
    svg,
    record: {
      ...record(slug, name, "new"),
      sourceUrl: "https://www.openstreetmap.org/relation/2",
      lengthM: 5217,
      hasStart: false
    }
  }
}

/** Staging directories the script leaves in the system temp directory. */
const stagingDirs = () =>
  readdirSync(tmpdir()).filter(name => name.startsWith("plt-track-maps-"))

/** Module text without the whitespace and key quotes a formatter adds. */
const compact = (source: string) =>
  source.replace(/\s+/g, "").replace(/"([A-Za-z_]+)":/g, "$1:")

describe("build-track-maps run", () => {
  let dir: string | null = null

  /** A site with these drawings and their catalogue, in a temporary folder. */
  function site(records: TrackMapRecord[]) {
    dir = mkdtempSync(join(tmpdir(), "plt-test-track-maps-"))
    const outDir = join(dir, "track-maps")
    mkdirSync(outDir)
    for (const map of records) {
      writeFileSync(
        join(outDir, `${map.slug}.svg`),
        drawing(`old ${map.name}`)
      )
    }
    const dataFile = join(dir, "track-maps.ts")
    writeFileSync(dataFile, renderCatalogue(records))
    return { outDir, dataFile, existing: records }
  }

  const svgOnDisk = (outDir: string, slug: string) =>
    readFileSync(join(outDir, `${slug}.svg`), "utf8")

  /**
   * A run over `jobs` whose fetches end as `outcomes` say. A circuit left
   * out gets a full drawing; "stop" ends the run where it is.
   */
  function fakeRun(
    setup: ReturnType<typeof site>,
    outcomes: Record<string, BuildOutcome | "stop">,
    argv: string[] = [],
    jobs: readonly CircuitJob[] = allJobs()
  ) {
    const lines: string[] = []
    const options: RunOptions = {
      argv,
      outDir: setup.outDir,
      dataFile: setup.dataFile,
      existing: setup.existing,
      jobs,
      log: line => lines.push(line),
      build: async circuit => {
        const outcome = outcomes[circuit.slug]
        if (outcome === "stop") throw new Error("stopped")
        return outcome ?? drawn(circuit.slug, circuit.slug)
      }
    }
    return runCli(options).then(result => ({ result, lines }))
  }

  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true })
    dir = null
  })

  it("publishes each new drawing and rewrites the catalogue from it", async () => {
    const setup = site([record(REQUIRED, "Silverstone Circuit")])

    const { result, lines } = await fakeRun(setup, {
      [REQUIRED]: drawn(REQUIRED, "Silverstone Circuit")
    })

    expect(result.exitCode).toBe(0)
    expect(result.failedRequired).toEqual([])
    expect(result.written).toEqual(allJobs().map(circuit => circuit.slug))
    expect(svgOnDisk(setup.outDir, REQUIRED)).toBe(drawing("Silverstone Circuit"))
    const catalogue = readFileSync(setup.dataFile, "utf8")
    expect(catalogue).toContain('note: "new"')
    expect(catalogue).toContain("https://www.openstreetmap.org/relation/2")
    expect(lines[0]).toBe(`circuits ${allJobs().length}`)
    expect(stagingDirs()).toEqual([])
  })

  it("keeps a drawing and its entry when the fetch fails", async () => {
    const setup = site([
      record(REQUIRED, "Silverstone Circuit"),
      record(OPTIONAL, "Brands Hatch")
    ])
    const reason =
      "504 https://www.openstreetmap.org/api/0.6/relation/7218462/full.json"

    const { result, lines } = await fakeRun(setup, {
      [REQUIRED]: drawn(REQUIRED, "Silverstone Circuit"),
      [OPTIONAL]: { kind: "failed", reason }
    })

    expect(svgOnDisk(setup.outDir, OPTIONAL)).toBe(drawing("old Brands Hatch"))
    const catalogue = readFileSync(setup.dataFile, "utf8")
    expect(catalogue).toContain('slug: "brands-hatch"')
    expect(catalogue).toContain('note: "old"')
    expect(result.kept).toEqual([{ slug: OPTIONAL, reason }])
    expect(result.gaps).toEqual([])
    // Not a required circuit, so the run succeeds with the old drawing kept.
    expect(result.exitCode).toBe(0)
    expect(lines).toContain(
      `KEEP ${OPTIONAL} previous drawing kept: ${reason}`
    )
  })

  it("exits non-zero when a circuit that must have a drawing fails, and still keeps its old one", async () => {
    const setup = site([
      record(REQUIRED, "Silverstone Circuit"),
      record(OPTIONAL, "Brands Hatch")
    ])

    const { result, lines } = await fakeRun(setup, {
      [REQUIRED]: {
        kind: "failed",
        reason: "The operation was aborted due to timeout"
      },
      [OPTIONAL]: drawn(OPTIONAL, "Brands Hatch")
    })

    expect(result.exitCode).toBe(1)
    expect(result.failedRequired).toEqual([REQUIRED])
    expect(result.written).not.toContain(REQUIRED)
    expect(result.written).toContain(OPTIONAL)
    expect(svgOnDisk(setup.outDir, REQUIRED)).toBe(
      drawing("old Silverstone Circuit")
    )
    const catalogue = readFileSync(setup.dataFile, "utf8")
    expect(catalogue).toContain('slug: "silverstone-circuit"')
    expect(catalogue).toContain('note: "old"')
    expect(lines).toContain(`missing required: ${REQUIRED}`)
  })

  it("keeps the old drawing when the fetch finds no outline, or the outline collapses", async () => {
    const setup = site([
      record(REQUIRED, "Silverstone Circuit"),
      record(OPTIONAL, "Brands Hatch")
    ])

    const { result } = await fakeRun(setup, {
      [REQUIRED]: { kind: "gap", reason: "no closed raceway outline" },
      [OPTIONAL]: drawn(OPTIONAL, "Brands Hatch", drawing("dot", 3))
    })

    expect(result.kept).toEqual([
      { slug: REQUIRED, reason: "no closed raceway outline" },
      { slug: OPTIONAL, reason: "outline simplified to a dot" }
    ])
    expect(result.written).not.toContain(REQUIRED)
    expect(result.written).not.toContain(OPTIONAL)
    expect(svgOnDisk(setup.outDir, REQUIRED)).toBe(
      drawing("old Silverstone Circuit")
    )
    expect(svgOnDisk(setup.outDir, OPTIONAL)).toBe(
      drawing("old Brands Hatch")
    )
    // A required circuit without a new drawing is still a failed run.
    expect(result.exitCode).toBe(1)
  })

  it("redraws only the circuits asked for and leaves every other one alone", async () => {
    const setup = site([
      record(REQUIRED, "Silverstone Circuit"),
      record(OPTIONAL, "Brands Hatch")
    ])

    const { result, lines } = await fakeRun(
      setup,
      { [OPTIONAL]: drawn(OPTIONAL, "Brands Hatch") },
      [`--only=${OPTIONAL}`]
    )

    expect(lines[0]).toBe("circuits 1")
    expect(result.written).toEqual([OPTIONAL])
    expect(result.failedRequired).toEqual([])
    expect(svgOnDisk(setup.outDir, OPTIONAL)).toBe(drawing("Brands Hatch"))
    expect(svgOnDisk(setup.outDir, REQUIRED)).toBe(
      drawing("old Silverstone Circuit")
    )
    const catalogue = readFileSync(setup.dataFile, "utf8")
    expect(catalogue).toContain('slug: "silverstone-circuit"')
    expect(catalogue).toContain('slug: "brands-hatch"')
    expect(result.exitCode).toBe(0)
  })

  it("reports a circuit that never had a drawing as a gap, and writes nothing for it", async () => {
    const setup = site([record(REQUIRED, "Silverstone Circuit")])

    const { result } = await fakeRun(setup, {
      [OPTIONAL]: {
        kind: "failed",
        reason: "429 https://overpass-api.de/api/interpreter"
      }
    })

    expect(result.gaps).toEqual([
      {
        slug: OPTIONAL,
        name: OPTIONAL,
        reason: "429 https://overpass-api.de/api/interpreter"
      }
    ])
    expect(result.kept).toEqual([])
    expect(readdirSync(setup.outDir).includes(`${OPTIONAL}.svg`)).toBe(false)
    expect(readFileSync(setup.dataFile, "utf8")).not.toContain(OPTIONAL)
  })

  it("publishes nothing when the run stops part-way", async () => {
    const setup = site([
      record(REQUIRED, "Silverstone Circuit"),
      record(OPTIONAL, "Brands Hatch")
    ])
    const catalogue = readFileSync(setup.dataFile, "utf8")

    await expect(fakeRun(setup, { [OPTIONAL]: "stop" })).rejects.toThrow(
      "stopped"
    )

    // Drawn and staged before the stop, and still not published.
    expect(svgOnDisk(setup.outDir, REQUIRED)).toBe(
      drawing("old Silverstone Circuit")
    )
    expect(readFileSync(setup.dataFile, "utf8")).toBe(catalogue)
    expect(stagingDirs()).toEqual([])
  })

  it("refuses an --only circuit that is not in the catalogue", async () => {
    const setup = site([record(REQUIRED, "Silverstone Circuit")])
    const catalogue = readFileSync(setup.dataFile, "utf8")

    const { result, lines } = await fakeRun(setup, {}, ["--only=nowhere"])

    expect(result.exitCode).toBe(1)
    expect(lines).toEqual(["unknown --only circuit: nowhere"])
    expect(readFileSync(setup.dataFile, "utf8")).toBe(catalogue)
  })

  it("keeps a catalogue entry whose circuit has left the seed calendars, and says so", async () => {
    const gone = "petronas-sepang-international-circuit"
    const setup = site([record(REQUIRED, "Silverstone Circuit"), record(gone, "Sepang")])

    const { result, lines } = await fakeRun(
      setup,
      { [REQUIRED]: drawn(REQUIRED, "Silverstone Circuit") },
      [],
      [job(REQUIRED)]
    )

    expect(result.stale).toEqual([gone])
    expect(lines).toContain(`  stale ${gone}: entry kept`)
    expect(readFileSync(setup.dataFile, "utf8")).toContain(`slug: "${gone}"`)
    expect(svgOnDisk(setup.outDir, gone)).toBe(drawing("old Sepang"))
  })

  it("lets a redrawn circuit keep the pages its entry already named", async () => {
    const named: TrackMapRecord = {
      ...record(REQUIRED, "Silverstone Circuit"),
      usedOn: [
        {
          href: `/circuits/${REQUIRED}`,
          name: "the Silverstone Circuit circuit guide"
        }
      ]
    }
    const setup = site([named])

    await fakeRun(
      setup,
      { [REQUIRED]: drawn(REQUIRED, "Silverstone Circuit") },
      [],
      [job(REQUIRED)]
    )

    expect(readFileSync(setup.dataFile, "utf8")).toContain(
      '"name":"the Silverstone Circuit circuit guide"'
    )
  })
})

describe("build-track-maps catalogue", () => {
  it("passes a drawing with enough commands and refuses a dot", () => {
    expect(passesChecks(drawing("Circuit", MIN_DRAWING_COMMANDS))).toBe(true)
    expect(
      passesChecks(drawing("Circuit", MIN_DRAWING_COMMANDS - 1))
    ).toBe(false)
    expect(passesChecks("<svg><title>Only a title</title></svg>")).toBe(false)
  })

  it("writes the catalogue module on disk from today's records", () => {
    const onDisk = readFileSync(
      join(process.cwd(), "data/track-maps.ts"),
      "utf8"
    )
    // So a run keeps the exports, and every record, that the site uses today.
    expect(compact(renderCatalogue(TRACK_MAPS))).toBe(compact(onDisk))
  })

  it("replaces a redrawn record and keeps the rest", () => {
    const merged = mergeCatalogue(
      [record(REQUIRED, "Silverstone Circuit"), record(OPTIONAL, "Brands Hatch")],
      [drawn(REQUIRED, "Silverstone Circuit").record]
    )

    expect(merged.map(row => [row.slug, row.note])).toEqual([
      ["silverstone-circuit", "new"],
      ["brands-hatch", "old"]
    ])
  })

  it("reads --only, and nothing else, from the arguments", () => {
    expect(parseOnly(["npx", "tsx", "scripts/build-track-maps.ts"])).toBeNull()
    expect(parseOnly(["--only=a,b,,"])).toEqual(new Set(["a", "b"]))
    expect(parseOnly(["--only="])).toBeNull()
  })

  it("runs only when started as the command itself", () => {
    const here = "file:///repo/scripts/build-track-maps.ts"
    expect(isDirectCliExecution(here, "/repo/scripts/build-track-maps.ts")).toBe(
      true
    )
    expect(isDirectCliExecution(here, "/repo/node_modules/.bin/vitest")).toBe(
      false
    )
    expect(isDirectCliExecution(here, undefined)).toBe(false)
  })
})

describe("build-track-maps drawing", () => {
  /** A closed ring of 24 points, about 5 by 5 kilometres, ending where it began. */
  const ring = Array.from({ length: 25 }, (_, index) => ({
    lat: 52.078 + 0.022 * Math.cos((index / 24) * Math.PI * 2),
    lon: -1.016 + 0.036 * Math.sin((index / 24) * Math.PI * 2)
  }))
  const outline = {
    points: ring,
    start: null,
    sourceUrl: "https://www.openstreetmap.org/relation/51160",
    lengthM: 12_400
  }

  it("draws one racing line that passes its own check, with no blank line", () => {
    const svg = renderSvg("Silverstone & Co", outline)

    expect(svg).toContain("<title>Silverstone &amp; Co</title>")
    expect(svg).toMatch(/<path class="trace" d="M[^"]*Z" stroke-width="20"\/>/)
    expect(svg.match(/<path /g)).toHaveLength(1)
    expect(passesChecks(svg)).toBe(true)
    expect(svg).not.toMatch(/^[ \t]+$/m)
  })

  it("adds the start mark on its own line when the outline has one", () => {
    const svg = renderSvg("Circuit", { ...outline, start: ring[0] })

    expect(svg.match(/<path /g)).toHaveLength(2)
    expect(svg).toContain('stroke-width="28"/>')
    expect(svg).not.toMatch(/^[ \t]+$/m)
  })
})
