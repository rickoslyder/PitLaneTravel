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
    "Three-day general admission is now available for ninety-five dollars. Single day tickets go on sale in the new year 2027, but the exact date hasn't been announced.";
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
    valid.replace("now available", "not on sale"),
    valid.replace("ninety-five dollars", "€95"),
    valid.split(", but")[0],
    `${valid} Parking is free.`,
    `${valid} On January 3.`,
    `${valid} Plus $3.`,
    `${valid} Limit four tickets.`,
    `${valid} Ticket number 2028.`,
    valid.replace("now available", "sold out"),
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
