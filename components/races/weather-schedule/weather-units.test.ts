import { afterEach, describe, expect, it, vi } from "vitest"
import {
  CURRENCY_COOKIE,
  PREFERENCE_EVENT,
  UNITS_COOKIE,
  savePreference
} from "@/lib/units/preference"
import { WeatherAndSchedule } from "./WeatherAndSchedule"

// There is no DOM library here, so the card is mounted with just the two hooks
// it uses: state is kept by call order, and effects run once after a render.
const hooks = vi.hoisted(() => ({
  state: [] as unknown[],
  cursor: 0,
  effects: [] as (() => void | (() => void))[],
  mounted: false
}))

vi.mock("react", async importOriginal => ({
  ...(await importOriginal<typeof import("react")>()),
  useState: (initial: unknown) => {
    const index = hooks.cursor++
    if (!(index in hooks.state)) hooks.state[index] = initial
    return [
      hooks.state[index],
      (next: unknown) => {
        hooks.state[index] = next
      }
    ]
  },
  useEffect: (effect: () => void | (() => void)) => {
    if (!hooks.mounted) hooks.effects.push(effect)
  }
}))

vi.mock("@/actions/db/race-weather-actions", () => ({
  getRaceWeatherAction: async (...args: unknown[]) => {
    const us = args[3] === "us"
    return {
      isSuccess: true,
      data: [
        {
          id: "day",
          date: new Date("2027-02-19T12:00:00Z"),
          conditions: "Clear",
          temp: us ? "72" : "22",
          precipProb: "10",
          windSpeed: us ? "20" : "30.5",
          humidity: "60"
        }
      ]
    }
  }
}))

type Node = { props?: Record<string, any> } | Node[] | string | number | null

function walk(node: any, visit: (node: any) => void): void {
  if (Array.isArray(node)) return node.forEach(child => walk(child, visit))
  visit(node)
  if (node?.props) walk(node.props.children, visit)
}

function render() {
  hooks.cursor = 0
  const tree = WeatherAndSchedule({
    race: {
      id: "race",
      slug: "race",
      date: "2027-02-21",
      weekend_start: "2027-02-18",
      weekend_end: "2027-02-21"
    } as never,
    showGenericSchedule: false
  }) as Node
  let text = ""
  const toggles: Record<string, any> = {}
  walk(tree, node => {
    if (typeof node === "string" || typeof node === "number") text += node
    const label = node?.props?.["aria-label"]
    if (label) toggles[label] = node.props
  })
  return { text, toggles }
}

const reading = () => {
  const { text } = render()
  return [
    text.match(/(22|72)°[CF]/)?.[0],
    text.match(/[\d.]+ (mph|km\/h)/)?.[0]
  ]
}

function press(label: string) {
  const toggle = render().toggles[label]
  toggle.onPressedChange(!toggle.pressed)
}

async function mount(units: string) {
  const jar = new Map<string, string>()
  const dataset: Record<string, string> = { units }
  const target = new EventTarget()
  const removed = vi.spyOn(target, "removeEventListener")
  vi.stubGlobal("window", target)
  vi.stubGlobal("document", {
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join("; ")
    },
    set cookie(value: string) {
      const [name, stored] = value.split(";")[0].split("=")
      if (stored) jar.set(name, stored)
      else jar.delete(name)
    },
    documentElement: {
      dataset,
      setAttribute: (name: string, value: string) => {
        dataset[name.replace("data-", "")] = value
      }
    }
  })
  render()
  hooks.mounted = true
  const cleanups = hooks.effects.map(effect => effect())
  await new Promise(resolve => setTimeout(resolve, 0))
  return { removed, unmount: () => cleanups.forEach(cleanup => cleanup?.()) }
}

afterEach(() => {
  vi.unstubAllGlobals()
  hooks.state = []
  hooks.effects = []
  hooks.mounted = false
})

describe("WeatherAndSchedule units", () => {
  it("follows the site switcher after mounting", async () => {
    await mount("metric")
    expect(reading()).toEqual(["22°C", "30.5 km/h"])
    savePreference(UNITS_COOKIE, "us")
    expect(reading()).toEqual(["72°F", "20 mph"])
    savePreference(UNITS_COOKIE, "uk")
    expect(reading()).toEqual(["22°C", "19 mph"])
  })

  it("keeps its own toggles, including through a currency change", async () => {
    await mount("metric")
    press("Toggle temperature unit")
    press("Toggle distance unit")
    expect(reading()).toEqual(["72°F", "20 mph"])
    savePreference(CURRENCY_COOKIE, "GBP")
    expect(reading()).toEqual(["72°F", "20 mph"])
  })

  it("stops listening when unmounted", async () => {
    const { removed, unmount } = await mount("metric")
    unmount()
    expect(removed).toHaveBeenCalledWith(PREFERENCE_EVENT, expect.any(Function))
  })
})
