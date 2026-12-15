import { calendarDay, speakTime } from "./times.ts";
import { readFileSync, readdirSync } from "node:fs";
import { INDYCAR_2027_TRACKER as indy } from "../data/guides/indycar-2027-ticket-tracker.ts";
import { f1TicketSales2027 as sales } from "../data/guides/f1-2027-ticket-sales.ts";
import calendar from "../data/seeds/f1-2026-calendar.json" with { type: "json" };
import { schemas, missing } from "./protocol.ts";

const read = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const guides = readdirSync(new URL("../content/guides/", import.meta.url))
  .filter((x) => x.endsWith(".mdx"))
  .map((file) => {
    const source = `content/guides/${file}`;
    const metadata = read(source).split(/^---\s*$/m)[1] ?? "";
    return {
      source,
      title: metadata.match(/^title: (.*)$/m)?.[1].replaceAll('"', "") ?? "",
      description: metadata.match(/^description: (.*)$/m)?.[1] ?? "",
    };
  });
const phoenix = read("content/guides/indycar-phoenix-2027-planner.mdx");
const weekend = phoenix
  .split("\n")
  .find((line) => line.startsWith("- **The weekend:**"))
  ?.replace("- **The weekend:** ", "");
const abu = read("content/guides/abu-dhabi-grand-prix-travel-guide.mdx")
  .split("| Session |")[1]
  .split("\n\n")[0]
  .split("\n")
  .slice(2)
  .map((line) => {
    const [, label, day, , utc] = line.split("|").map((s) => s.trim());
    const date = day.match(/Dec (\d+)$/)?.[1];
    if (!date) throw Error("Missing session date");
    const [start, end] = utc
      .split("–")
      .map((t) => `2026-12-${date.padStart(2, "0")}T${t}:00Z`);
    return `${label.split(" (")[0]}: ${speakTime("Abu Dhabi", start, end)}.`;
  })
  .join(" ");
const vegas = JSON.parse(
  read("content/circuit-hubs/las-vegas-strip-circuit.json"),
).keyFacts;
const single = read(
  "content/guides/indycar-2027-ticket-on-sale-dates.mdx",
).match(
  /(New year 2027):\*\* St\. Petersburg single-day tickets .*No dates yet/,
)?.[1];
const norm = (x: string) =>
  x
    .toLowerCase()
    .replace(
      /\b(grand prix|gp|circuit|raceway|street|streets|of|the|strip|race)\b/g,
      " ",
    )
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const matches = (q: string, ...names: string[]) =>
  names.some((n) => norm(n) === q);
export function lookup(name: string, args: Record<string, unknown>): string {
  const schema = schemas.find((s) => s.name === name);
  if (
    !schema ||
    !args ||
    Object.keys(args).some(
      (k) => !Object.hasOwn(schema.parameters.properties, k),
    ) ||
    typeof args.query !== "string" ||
    args.query.length > 100
  )
    return missing;
  const q = norm(args.query);
  if (!q) return missing;
  if (name === "search_guides") {
    const terms = q.split(" ");
    return (
      guides
        .filter(
          (g) =>
            g.title &&
            g.description &&
            terms.every((t) =>
              norm(`${g.title} ${g.description} ${g.source}`)
                .split(" ")
                .includes(t),
            ),
        )
        .slice(0, 3)
        .map((g) => `${g.title} — ${g.description}`)
        .join("\n") || missing
    );
  }
  const { series, year } = args;
  if (
    !["F1", "IndyCar", "NASCAR"].includes(String(series)) ||
    ![2026, 2027].includes(Number(year))
  )
    return missing;
  const schedule = name === "schedule";
  const tickets = name === "tickets";
  if (
    series === "NASCAR" &&
    year === 2027 &&
    matches(q, "Phoenix", "Straight Talk 500", "GOVX 200")
  ) {
    if (schedule && weekend) return `${weekend} I don't have the start times.`;
    if (tickets)
      return (
        phoenix.split("\n").find((l) => l.startsWith("One Saturday ticket")) ||
        missing
      );
  }
  if (series === "IndyCar" && year === 2027) {
    const row = indy.find((r) =>
      matches(
        q,
        r.name,
        r.officialName ?? "",
        r.venue,
        ...(r.round === 1 ? ["St Pete", "Saint Petersburg"] : []),
      ),
    );
    if (!row) return missing;
    if (schedule)
      return `${row.name} race day: ${calendarDay(new Date(row.raceDay), "UTC")}. I don't have the start time.`;
    if (
      tickets &&
      row.round === 1 &&
      single &&
      row.status === "on_sale" &&
      row.currency === "USD" &&
      row.lowestPrice &&
      row.lowestBuys?.includes("three-day general admission")
    )
      return `St. Petersburg three-day general admission is on sale for US$${row.lowestPrice}. The single-day tickets are due to go on sale in the ${single}. No exact date has been announced yet.`;
    if (tickets)
      return [
        `${row.name} 2027 as of December 13, 2026`,
        row.status.replaceAll("_", " "),
        row.lowestPrice
          ? `${row.currency} ${row.lowestPrice} for ${row.lowestBuys}`
          : "",
      ]
        .filter(Boolean)
        .join(". ");
    return `${row.venue}, ${row.city}`;
  }
  if (series === "F1") {
    if (tickets && year === 2027) {
      const row = sales.find((r) => matches(q, r.race.split(" (")[0]));
      return row
        ? `2027 ${row.race}: ${row.onSaleDate} via ${row.seller}`
        : missing;
    }
    if (year !== 2026 || tickets) return missing;
    const row = calendar.races.find((r) =>
      matches(q, r.name.replace(" 2026", ""), r.circuit, r.location),
    );
    if (!row) return missing;
    if (schedule) {
      if (row.location === "Abu Dhabi") return abu;
      return `${row.name} race start: ${speakTime(row.location, row.date)}. I don't have the other session times.`;
    }
    return `${row.circuit}, ${row.location}, ${row.country}${row.location === "Las Vegas" ? `. Nearest airport: ${vegas.nearestAirports[0].name} (${vegas.nearestAirports[0].code})` : ""}`;
  }
  return missing;
}
