# MCP server

A public, read-only [Model Context Protocol](https://modelcontextprotocol.io) endpoint that answers race-travel questions from the same sourced records as the race pages. No account, no key, no cookies.

- **Endpoint:** `https://www.pitlanetravel.com/api/mcp` (once deployed; `http://localhost:3000/api/mcp` with `npm run dev`)
- **Transport:** Streamable HTTP, stateless. One JSON-RPC message per `POST`, answered as JSON. No sessions, no server-sent streams, no batches. `GET` and `DELETE` return 405.
- **Protocol versions:** `2026-07-28` (per-request version, `server/discover`), and the `initialize` handshake for `2025-11-25`, `2025-06-18`, `2025-03-26` and `2024-11-05`.
- **Limits:** 60 requests a minute per address and 1,200 a minute overall, per server instance. Bodies up to 32 KB. If the limiter fails, requests are refused.
- **Browsers:** any origin may call it. It reads no credentials.

## Tools

| Tool | Answers | Arguments |
|---|---|---|
| `find_races` | Which race weekends, where and when | `series`, `country`, `query`, `from`, `to`, `month`, `include_past`, `limit` (all optional) |
| `get_race` | One weekend: dates, weather, plugs, money, emergency number, bags, links | `race`, `series?` |
| `get_practicalities` | Adapters, currency and rates, emergency numbers, local apps, bag rules | `place`, `origin?` (`UK`, `US`, `EU`) |
| `get_packing_list` | What to pack for a race, with the reason for each item | `race`, `series?` |
| `compare_grandstands` | Roof, sun, screen, view, price band by stand (Formula 1 seating) | `circuit`, `cover?`, `price?`, `looking_for?` |
| `get_weather_outlook` | Forecast within 14 days, otherwise the month's historical normals | `place`, `month?` |

Series are `f1`, `motogp`, `wec`, `indycar`, `nascar` and `formula-e`. Countries take a name or two-letter code. Races take a `race_slug` from `find_races`, or an event or circuit name.

A circuit name that matches several races resolves to the next upcoming one and lists the others (Spa hosts both a WEC and a Formula 1 weekend). A name that matches several circuits returns the choices.

## Answers

Each result has readable `content` text and `structuredContent`:

- `ok`, the tool's own fields, and `provenance`:
  - `sources` (publisher and https link), `checked_on`, `review_by`, `stale`, and `records` with the same per record
  - `live_feeds` for forecasts and exchange rates: provider, `fetched_at`, `stale`
  - `notices`, such as "not a forecast" for historical normals
- On failure `isError` is true and `structuredContent.error` holds `tag`, `message`, `next_action` and, for an ambiguous name, `candidates`.

## Examples

```bash
curl -s http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_practicalities","arguments":{"place":"Spa","origin":"US"}}}'

curl -s http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_weather_outlook","arguments":{"place":"Suzuka","month":4}}}'
```

## Connecting a client

Add a remote (Streamable HTTP) server with the endpoint URL and no authentication.

- **Claude Code:** `claude mcp add --transport http pit-lane https://www.pitlanetravel.com/api/mcp`
- **Clients configured by JSON:**

  ```json
  { "mcpServers": { "pit-lane": { "url": "https://www.pitlanetravel.com/api/mcp" } } }
  ```

- **Assistants with custom connectors:** add the URL as a connector and choose no authentication.

## Code and checks

| Path | Role |
|---|---|
| `app/api/mcp/route.ts` | HTTP: rate limit, body cap, CORS |
| `lib/mcp/protocol.ts` | JSON-RPC methods |
| `lib/mcp/registry.ts`, `lib/mcp/tools/` | Tool definitions, input validation |
| `lib/mcp/eval/questions.ts` | The standard question set and the facts each answer must contain |

`npm test` runs the question set offline against the tool handlers. After a deploy, ask an outside assistant the same questions and compare its answers with the listed facts.
