import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { z } from "zod"

export const TRAVEL_HUBS_DIR = path.join(
  process.cwd(),
  "content",
  "travel-hubs"
)

export const TRAVEL_HUB_SLUGS = ["flights", "hotels", "transport"] as const
export type TravelHubSlug = (typeof TRAVEL_HUB_SLUGS)[number]

const frontmatterSchema = z
  .object({
    slug: z.enum(TRAVEL_HUB_SLUGS),
    title: z.string().min(1),
    description: z.string().min(1),
    sources: z.array(z.string().url()).min(1)
  })
  .strict()

export type TravelHub = {
  slug: TravelHubSlug
  title: string
  description: string
  sources: string[]
  headline: string
  body: string
  pathname: `/${TravelHubSlug}`
}

function unquote(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
  ) {
    return value.slice(1, -1)
  }
  return value
}

function parseFrontmatterBlock(
  block: string,
  filename: string
): Record<string, string | string[]> {
  const data: Record<string, string | string[]> = {}
  const lines = block.split(/\r?\n/)
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) {
      index += 1
      continue
    }

    const match = /^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/.exec(line)
    if (!match) {
      throw new Error(`${filename} has an invalid frontmatter line`)
    }

    const key = match[1]
    const rawValue = match[2]
    if (rawValue === "") {
      const items: string[] = []
      let next = index + 1
      while (next < lines.length && /^  - /.test(lines[next])) {
        items.push(unquote(lines[next].slice(4).trim()))
        next += 1
      }
      if (items.length === 0) {
        throw new Error(`${filename} is missing a value for ${key}`)
      }
      data[key] = items
      index = next
      continue
    }

    data[key] = unquote(rawValue.trim())
    index += 1
  }

  return data
}

function assertPublishableBody(body: string, filename: string) {
  if (/\bHOLD\b/.test(body) || /\bTODO\b/.test(body)) {
    throw new Error(`${filename} contains HOLD or TODO and cannot be published`)
  }
  const internalResearchPath = ["/", "workspace", "/"].join("")
  if (body.includes("<!--") || body.includes(internalResearchPath)) {
    throw new Error(
      `${filename} contains an unpublished note or internal path and cannot be published`
    )
  }
}

export function parseTravelHubSource(
  source: string,
  filename: string
): TravelHub {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source)
  if (!match) {
    throw new Error(`${filename} is missing frontmatter`)
  }

  const parsed = frontmatterSchema.safeParse(
    parseFrontmatterBlock(match[1], filename)
  )
  if (!parsed.success) {
    throw new Error(`${filename} has invalid frontmatter`)
  }

  const expectedSlug = filename.replace(/\.md$/, "")
  if (parsed.data.slug !== expectedSlug) {
    throw new Error(`${filename} slug does not match the filename`)
  }

  if (!TRAVEL_HUB_SLUGS.includes(parsed.data.slug)) {
    throw new Error(`${filename} is not a travel hub`)
  }

  const httpsOnly = parsed.data.sources.every(href =>
    href.startsWith("https://")
  )
  if (!httpsOnly) {
    throw new Error(`${filename} has a non-https source`)
  }

  const rawBody = match[2].replace(/^\s*/, "")
  const headlineMatch = /^# (.+)\r?\n+([\s\S]*)$/.exec(rawBody)
  if (!headlineMatch) {
    throw new Error(`${filename} is missing a top-level heading`)
  }
  const headline = headlineMatch[1].trim()
  const body = headlineMatch[2]
  assertPublishableBody(body, filename)

  return {
    slug: parsed.data.slug,
    title: parsed.data.title,
    description: parsed.data.description,
    sources: parsed.data.sources,
    headline,
    body,
    pathname: `/${parsed.data.slug}`
  }
}

const cache = new Map<TravelHubSlug, TravelHub>()

function loadAll(): Map<TravelHubSlug, TravelHub> {
  if (cache.size === TRAVEL_HUB_SLUGS.length) return cache

  const files = readdirSync(TRAVEL_HUBS_DIR).filter(name =>
    name.endsWith(".md")
  )
  for (const filename of files) {
    if (filename.endsWith(".notes.md")) {
      throw new Error(`${filename} must not be published as a travel hub`)
    }
    const source = readFileSync(path.join(TRAVEL_HUBS_DIR, filename), "utf8")
    const hub = parseTravelHubSource(source, filename)
    cache.set(hub.slug, hub)
  }

  for (const slug of TRAVEL_HUB_SLUGS) {
    if (!cache.has(slug)) {
      throw new Error(`Missing travel hub ${slug}.md`)
    }
  }

  return cache
}

export function getTravelHub(slug: TravelHubSlug): TravelHub {
  const hub = loadAll().get(slug)
  if (!hub) {
    throw new Error(`Missing travel hub ${slug}`)
  }
  return hub
}

export function listTravelHubs(): TravelHub[] {
  return TRAVEL_HUB_SLUGS.map(slug => getTravelHub(slug))
}
