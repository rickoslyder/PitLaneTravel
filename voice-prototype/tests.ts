import assert from "node:assert/strict";
import { test } from "node:test";
import { once } from "node:events";
import { WebSocket } from "ws";
import { start } from "./server.ts";
import { complete, missing, update } from "./protocol.ts";
import { lookup } from "./data.ts";
import { mint } from "./auth.ts";

test("Unsupported lookups stay empty", () => {
  for (const args of [
    { series: "F1", query: "Las Vegas", year: 2027 },
    { series: "NASCAR", query: "Daytona", year: 2027 },
    { series: "IndyCar", query: "Phoenix", year: 2026 },
  ]) {
    assert.equal(lookup("schedule", args), missing);
  }
  assert.equal(lookup("constructor", {}), missing);
  assert.equal(lookup("search_guides", { query: "nonexistent" }), missing);
});
test("Mint requires a server credential and restricts delegated access", async (t) => {
  const old = process.env.FISH_API_KEY;
  t.after(() => {
    if (old === undefined) delete process.env.FISH_API_KEY;
    else process.env.FISH_API_KEY = old;
  });
  delete process.env.FISH_API_KEY;
  await assert.rejects(mint(), /FISH_API_KEY/);
  process.env.FISH_API_KEY = crypto.randomUUID();
  const origin = "http://127.0.0.1:8787";
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      assert.deepEqual(JSON.parse(String(init.body)), {
        ttl_seconds: 30,
        max_session_duration_seconds: 300,
        allowed_origins: [origin],
        scopes: ["realtime:write"],
      });
      return Response.json({ token: crypto.randomUUID() });
    },
  );
  await assert.rejects(mint(origin), /Invalid token response/);
});
test(
  "Loopback rejects foreign origins and consumes each token once",
  { timeout: 5000 },
  async (t) => {
    const server = await start();
    t.after(() => server.close());
    const { origin } = server;
    const post = (from: string) =>
      fetch(`${origin}/token`, {
        method: "POST",
        headers: { origin: from, "x-trip": "1" },
      });
    assert.equal((await post("https://example.org")).status, 403);
    const response = await post(origin);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.deepEqual(Object.keys(body), ["token"]);
    const connect = () =>
      new WebSocket(
        `${origin.replace("http", "ws")}/realtime`,
        ["bearer", body.token],
        { origin },
      );
    const socket = connect();
    const events: string[] = [];
    const done = new Promise<void>((resolve, reject) => {
      socket.on("error", reject);
      socket.on("message", async (raw) => {
        try {
          const event = JSON.parse(raw.toString());
          events.push(event.type);
          const send = (e: object) => socket.send(JSON.stringify(e));
          if (event.type === "session.created") send(update(false));
          if (event.type === "session.updated")
            for (let i = 0; i < 25; i++)
              send({
                type: "input_audio_buffer.append",
                audio: Buffer.alloc(960, 1).toString("base64"),
              });
          if (event.type === "response.function_call_arguments.done") {
            const result = await complete(event, async (n, a) => lookup(n, a));
            assert.equal(result.event.item.call_id, event.call_id);
            send(result.event);
          }
          if (event.type === "response.output_audio_transcript.delta")
            assert.match(event.delta, /three-day/);
          if (event.type === "response.output_audio.delta")
            assert.ok(Buffer.from(event.delta, "base64").some((b) => b !== 0));
          if (
            event.type === "response.done" &&
            event.response.output[0].type === "message"
          )
            resolve();
          if (event.type === "error") reject(Error("Mock rejected turn"));
        } catch (err) {
          reject(err);
        }
      });
    });
    await done;
    for (const name of [
      "input_audio_buffer.committed",
      "response.output_audio_transcript.delta",
      "response.output_audio.delta",
    ])
      assert.ok(events.includes(name));
    await once(connect(), "error");
  },
);

test(
  "Text smoke path completes the same function exchange",
  { timeout: 5000 },
  async (t) => {
    const { textTurn } = await import("./turn.ts");
    const server = await start();
    t.after(() => server.close());
    const { origin } = server;
    const response = await fetch(`${origin}/token`, {
      method: "POST",
      headers: { origin, "x-trip": "1" },
    });
    const { token } = await response.json();
    const result = await textTurn(
      "When do St. Petersburg tickets go on sale?",
      `${origin.replace("http", "ws")}/realtime`,
      token,
      origin,
    );
    assert.deepEqual(result.results, [result.answer]);
    assert.match(result.answer, /New year 2027/);
  },
);

import calendar from "../data/seeds/f1-2026-calendar.json" with { type: "json" };
import { speakTime, zones } from "./times.ts";
import { verifiedReply } from "./facts.ts";

const vegasAnswer = lookup("schedule", {
  series: "F1",
  year: 2026,
  query: "Las Vegas GP",
});
const ticketAnswer = lookup("tickets", {
  series: "IndyCar",
  year: 2027,
  query: "St. Pete",
});
test("Venue clocks cover the full calendar and roll back the Vegas race day", () => {
  for (const row of calendar.races) {
    assert.ok(zones[row.location]);
    const answer = lookup("schedule", {
      series: "F1",
      year: 2026,
      query: row.circuit,
    });
    assert.match(answer, /\d+:\d\d [ap]m/);
    assert.doesNotMatch(answer, /\d{4}-\d{2}-\d{2}/);
  }
  assert.equal(
    speakTime("Las Vegas", "2026-11-22T04:00:00Z", undefined, true),
    "Saturday, November 21, 2026, 8:00 pm Las Vegas time, which is 04:00 UTC on Sunday, November 22, 2026",
  );
  assert.match(
    vegasAnswer,
    /Saturday, November 21, 2026, 8:00 pm Las Vegas time/,
  );
  assert.match(speakTime("Las Vegas", "2026-07-22T04:00:00Z"), /9:00 pm/);
  assert.throws(() => speakTime("Unknown", "2026-11-22T04:00:00Z"));
});
test("Ticket paraphrases retain known price, type, availability and window before the gap", () => {
  const valid =
    "Three-day general admission is on sale for ninety-five dollars. Single day tickets go on sale in the new year 2027, but the exact date hasn't been announced.";
  const required = [
    "three-day",
    "general admission",
    "on sale",
    "US$95",
    "single-day",
    "New year 2027",
  ];
  for (const price of [
    "ninety-five dollars",
    "$95",
    "USD 95",
    "95 US dollars",
    "US$95.00",
  ]) {
    const reply = valid.replace("ninety-five dollars", price);
    assert.ok(verifiedReply(reply, [ticketAnswer], "", required), price);
    assert.ok(verifiedReply(reply, [ticketAnswer]), price);
  }
  for (const reply of [
    "I don't have that.",
    valid.replace("ninety-five", "ninety-six"),
    valid.replace("new year 2027", "future"),
    valid.replace("on sale", "not on sale"),
    valid.replace("ninety-five dollars", "€95"),
    valid.split(", but")[0],
    `${valid} Parking is free.`,
    `${valid} On January 3.`,
    `${valid} Plus $3.`,
    `${valid} Limit four tickets.`,
    `${valid} Ticket number 2028.`,
    valid.replace("on sale", "sold out"),
  ]) {
    assert.equal(verifiedReply(reply, [ticketAnswer]), false, reply);
  }
});
test("Spoken dates and clocks accept equivalent forms and reject unsupported claims", () => {
  const good =
    "The race starts Saturday 21st November 2026 at eight p.m. Las Vegas time. I don't have the other session times.";
  for (const clock of ["eight p.m.", "20:00", "8 PM", "8:00 pm"]) {
    assert.ok(
      verifiedReply(good.replace("eight p.m.", clock), [vegasAnswer], "", [
        "November 21",
        "8:00 pm",
      ]),
      clock,
    );
  }
  for (const reply of [
    good.replace("eight", "nine"),
    good.replace("Saturday", "Sunday"),
    good.replace("21st", "22nd"),
    good.replace("p.m.", "a.m."),
    good.replace("Las Vegas", "London"),
    `${good} Practice at 8:30 pm.`,
    `${good} Tickets cost $21.`,
    `${good} November 8.`,
    good.split(" I don't")[0],
  ]) {
    assert.equal(verifiedReply(reply, [vegasAnswer]), false, reply);
  }
  assert.ok(
    verifiedReply(
      `${good} That is round 17.`,
      [vegasAnswer],
      "What time is round 17?",
    ),
  );
  assert.equal(verifiedReply(good, []), false);
});

import { replyFailure } from "./facts.ts";
import { liveEntry } from "./report.ts";

test("Japan sale facts allow filler words and reordered fragments on both sides", () => {
  const source = lookup("tickets", {
    query: "Japan",
    series: "F1",
    year: 2027,
  });
  const required = ["Nov 15, 2026, 11:00 JST"];
  const reply =
    "General sale opened on Sun, Nov 15, 2026, at 11:00 JST / 02:00 UK.";
  assert.ok(verifiedReply(reply, [source], "", required));
  assert.ok(
    verifiedReply(
      "At 11:00 JST on November 15, 2026, the general sale opened.",
      [source],
      "",
      required,
    ),
  );
  assert.equal(verifiedReply(reply, [source], "", ["JST early access"]), false);
  assert.equal(
    verifiedReply(`${reply} Early access.`, [source], "", ["early access"]),
    false,
  );
  for (const invented of [
    " November 16, 2026.",
    " It costs $15.",
    " Gate 42.",
    " At 12:30 JST.",
    " It sold out.",
  ]) {
    assert.equal(
      verifiedReply(reply + invented, [source], "", required),
      false,
    );
  }
});

test("Phoenix possessives preserve internal apostrophes and match Sunday", () => {
  const source = lookup("tickets", {
    query: "Phoenix",
    series: "NASCAR",
    year: 2027,
  });
  const required = ["Saturday", "NASCAR O'Reilly", "two-day", "Sunday"];
  const reply =
    "One Saturday ticket covers the Würth 250 and the NASCAR O'Reilly race. The two-day ticket adds Sunday's NASCAR Cup race.";
  for (const wording of [
    reply,
    reply.replaceAll("'", "’"),
    reply.replace("Sunday's", "Sunday"),
  ]) {
    assert.ok(verifiedReply(wording, [source], "", required));
  }
  assert.equal(
    verifiedReply(reply.replace("O'Reilly", "Racing"), [source], "", required),
    false,
  );
});

test("Guide output permits its own description but no inferred gaps", () => {
  const question = "Find a Phoenix 2027 IndyCar guide.";
  const source = lookup("search_guides", { query: "Phoenix 2027" });
  const required = ["Würth 250 planner and parking"];
  assert.ok(verifiedReply(source, [source], question, required));
  assert.ok(
    verifiedReply(source.replaceAll('"', ""), [source], question, required),
  );
  for (const extra of [
    "The guide does not include the exact date for the full event or what remains unannounced beyond that.",
    "It doesn't mention parking.",
    "No information is available.",
    "I don't have that.",
  ]) {
    assert.match(
      replyFailure(`${source} ${extra}`, [source], question, required) ?? "",
      /gap|guide/i,
    );
  }
  assert.ok(
    verifiedReply("I don't have that", ["I don't have that"], question),
  );
});

test("Live report retains verbatim content and failure reasons, excluding credentials", () => {
  const sample = crypto.randomUUID();
  const entry = {
    question: "Which weekend?",
    answer: "First line.\nSecond line!",
    results: ["First record", "Second record"],
  };
  const report = liveEntry(entry, []);
  assert.match(report, /PASS.*Which weekend/);
  assert.match(report, /First line\.\n {4}Second line!/);
  assert.match(report, /First record[\s\S]+Second record/);
  const failed = liveEntry(
    {
      ...entry,
      answer: `Authorization: Bearer ${sample}\n${sample}`,
      failure: "Incomplete reply",
    },
    [sample],
  );
  assert.ok(failed.includes("FAIL") && failed.includes("Incomplete reply"));
  assert.ok(!failed.includes(sample) && !failed.includes("Authorization"));
});

test("Guide framing is allowed only outside the intact title and description", () => {
  const source = lookup("search_guides", { query: "Phoenix 2027" });
  const framed =
    'Found: *IndyCar Phoenix 2027: Würth 250 planner and parking* Description: "Saturday, March 13, 2027. What a Saturday ticket covers, Phoenix Raceway parking and rideshare, bag rules, and what has not been announced yet."';
  const check = (reply: string) =>
    verifiedReply(reply, [source], "Find a Phoenix guide", [
      "Würth 250 planner and parking",
    ]);
  assert.ok(check(framed));
  assert.ok(
    check(
      framed.replace("Found:", "Title:").replace("Description:", "It covers:"),
    ),
  );
  assert.ok(check(framed.replace("Found:", "The guide:")));
  for (const changed of [
    framed.replace("IndyCar Phoenix", "Phoenix IndyCar"),
    framed.replace("IndyCar Phoenix ", ""),
    framed.replace("a Saturday", "Saturday"),
    framed.replace("and rideshare", "and shuttles"),
    framed.replace(", and what has not been announced yet", ""),
    framed.replace("parking*", "parking and more*"),
    `${framed} Parking is included.`,
    `${framed} The guide doesn't mention start times.`,
  ])
    assert.equal(check(changed), false, changed);
});

test("Time and status claims must appear before synonym folding", () => {
  const sale = "Three-day general admission is on sale for US$95.";
  const check = (reply: string, source = sale) =>
    verifiedReply(reply, [source], "Is it available now?", [
      "three-day",
      "general admission",
      "on sale",
      "US$95",
    ]);
  assert.ok(check(sale));
  const now = sale.replace("on sale", "on sale now");
  assert.equal(check(now), false);
  assert.ok(check(now, now));
  assert.ok(check(now, sale.replace("on sale", "now on sale")));
  assert.equal(check(sale.replace("on sale", "available now")), false);
  assert.equal(check(sale.replace("on sale", "currently on sale")), false);
  for (const word of [
    "now",
    "today",
    "currently",
    "already",
    "right now",
    "still",
    "just",
    "soon",
    "tomorrow",
    "this week",
    "open",
    "closed",
    "sold out",
    "available",
    "live",
  ]) {
    assert.equal(
      check(sale.replace("on sale", `on sale ${word}`)),
      false,
      word,
    );
  }
});
