import { verifiedReply } from "./facts.ts";
import { textTurn } from "./turn.ts";
import { writeFileSync } from "node:fs";
import { endpoint, mint, requireKey } from "./auth.ts";
import { lookup } from "./data.ts";
import { complete, update } from "./protocol.ts";
const cal = "data/seeds/f1-2026-calendar.json → races";
const tracker =
  "data/guides/indycar-2027-ticket-tracker.ts → INDYCAR_2027_TRACKER";
const phx = "content/guides/indycar-phoenix-2027-planner.mdx";
const cases: [string, string, string, string, number, string[], string][] = [
  [
    "When do 2027 IndyCar St. Petersburg tickets go on sale?",
    "tickets",
    "St. Petersburg",
    "IndyCar",
    2027,
    [
      "on sale",
      "three-day",
      "New year 2027",
      "single-day",
      "general admission",
      "US$95",
      "No exact date",
    ],
    `${tracker}[round 1].status, lowestPrice, currency, lowestBuys and content/guides/indycar-2027-ticket-on-sale-dates.mdx → New year 2027`,
  ],
  [
    "What are the 2026 Las Vegas GP session times?",
    "schedule",
    "Las Vegas GP",
    "F1",
    2026,
    [
      "Saturday, November 21, 2026",
      "8:00 pm Las Vegas time",
      "other session times",
    ],
    `${cal}[Las Vegas].date (race only), times.ts → zones[Las Vegas]`,
  ],
  [
    "When is 2026 qualifying at Yas Marina?",
    "schedule",
    "Yas Marina",
    "F1",
    2026,
    [
      "Qualifying: Saturday, December 5, 2026, 6:00 pm to 7:00 pm Abu Dhabi time",
    ],
    "content/guides/abu-dhabi-grand-prix-travel-guide.mdx → 2026 Qualifying, UTC and times.ts → zones[Abu Dhabi]",
  ],
  [
    "When is the 2026 race at Silverstone?",
    "schedule",
    "Silverstone",
    "F1",
    2026,
    ["Sunday, July 5, 2026", "3:00 pm Silverstone time"],
    `${cal}[British].date, times.ts → zones[Silverstone]`,
  ],
  [
    "Nearest airport to the 2026 Las Vegas Strip Circuit?",
    "circuit",
    "Las Vegas Strip Circuit",
    "F1",
    2026,
    ["Harry Reid International (LAS)"],
    "content/circuit-hubs/las-vegas-strip-circuit.json → keyFacts.nearestAirports[0].name, code",
  ],
  [
    "When did Japan 2027 F1 general sale open?",
    "tickets",
    "Japan",
    "F1",
    2027,
    ["Nov 15, 2026, 11:00 JST"],
    "data/guides/f1-2027-ticket-sales.ts → f1TicketSales2027[Japan].onSaleDate",
  ],
  [
    "When is the Long Beach IndyCar race in 2027?",
    "schedule",
    "Long Beach",
    "IndyCar",
    2027,
    ["Sunday, April 18, 2027"],
    `${tracker}[Long Beach].raceDay`,
  ],
  [
    "Where is the Phoenix IndyCar race in 2027?",
    "circuit",
    "Phoenix",
    "IndyCar",
    2027,
    ["Phoenix Raceway, Avondale, Arizona"],
    `${tracker}[Phoenix].venue, city`,
  ],
  [
    "Find a Phoenix 2027 IndyCar guide.",
    "search_guides",
    "Phoenix 2027",
    "",
    0,
    ["Würth 250 planner and parking"],
    `${phx} → title`,
  ],
  [
    "Which NASCAR Cup race runs at Phoenix in March 2027 and when?",
    "schedule",
    "Phoenix",
    "NASCAR",
    2027,
    ["Sunday, March 14", "Straight Talk 500", "2027"],
    `${phx} → The weekend`,
  ],
  [
    "Does a Phoenix 2027 Saturday ticket cover NASCAR?",
    "tickets",
    "Phoenix",
    "NASCAR",
    2027,
    [
      "One Saturday ticket covers",
      "NASCAR O'Reilly",
      "two-day ticket adds Sunday",
    ],
    `${phx} → One Saturday ticket paragraph`,
  ],
];
const liveFacts: Record<string, string[]> = {
  "tickets:St. Petersburg": [
    "three-day",
    "general admission",
    "on sale",
    "US$95",
    "single-day",
    "New year 2027",
  ],
  "schedule:Las Vegas GP": ["Saturday", "November 21", "2026", "8:00 pm"],
  "schedule:Silverstone": ["Sunday", "July 5", "2026", "3:00 pm"],
  "schedule:Yas Marina": [
    "Qualifying",
    "Saturday",
    "December 5",
    "2026",
    "6:00 pm",
    "7:00 pm",
    "Abu Dhabi time",
  ],
  "schedule:Long Beach": ["Sunday", "April 18", "2027"],
  "tickets:Phoenix": ["Saturday", "NASCAR O'Reilly", "two-day", "Sunday"],
};
const smoke = process.argv.includes("--smoke");
const live = smoke || process.argv.includes("--live");
if (live) requireKey();
let passed = 0;
const lines = [
  "# Race trip checks",
  "",
  "Offline scripted calls through the session schemas. Each expected fragment must appear. Missing fields are tested as explicit gaps. These checks do not measure speech recognition or live routing.",
  "",
  "| Result | Question | Expected fragments | Source record | Actual |",
  "|---|---|---|---|---|",
];
const cell = (s: string) => s.replaceAll("|", "\\|").replaceAll("\n", "<br>");
for (const [question, name, query, series, year, expected, source] of smoke
  ? cases.slice(0, 1)
  : cases) {
  const args = series ? { query, series, year } : { query };
  const schema = update(true).session.tools.find((s) => s.name === name);
  if (!schema?.parameters.required.every((field) => Object.hasOwn(args, field)))
    throw Error("Schema mismatch");
  let answer: string;
  let ok: boolean;
  if (live) {
    try {
      const result = await textTurn(question, endpoint(), await mint());
      if (smoke)
        console.log(
          result.results.length,
          "lookup outputs sent",
          result.answer.length ? "and reply received" : "without a reply",
        );
      answer = result.answer;
      const reference = lookup(name, args);
      ok =
        result.results.includes(reference) &&
        verifiedReply(
          answer,
          result.results,
          question,
          liveFacts[`${name}:${query}`] ?? expected,
        );
    } catch (error) {
      console.error(
        error instanceof Error && error.message.startsWith("Mint HTTP ")
          ? error.message
          : "Session failed. Check inference permissions and connectivity.",
      );
      process.exitCode = 1;
      break;
    }
  } else {
    const result = await complete(
      { name, arguments: JSON.stringify(args), call_id: "test" },
      async (n, a) => lookup(n, a),
    );
    answer = JSON.parse(result.event.item.output).answer;
    ok = expected.every((s) => answer.includes(s));
  }
  if (ok) passed++;
  const status = ok ? "PASS" : "FAIL";
  console.log(status, question);
  lines.push(
    `| ${[status, question, expected.join(" · "), source, answer].map(cell).join(" | ")} |`,
  );
}
const total = smoke ? 1 : cases.length;
const summary = `${passed} passed, ${total - passed} failed`;
console.log(summary);
if (!live)
  writeFileSync("RESULTS.md", lines.concat("", summary, "").join("\n"));
if (passed !== total) process.exitCode = 1;
