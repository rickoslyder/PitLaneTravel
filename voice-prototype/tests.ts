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
