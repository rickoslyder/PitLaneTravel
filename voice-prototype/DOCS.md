# Protocol references

Read December 15, 2026.

- [Documentation index](https://docs.fish.audio/llms.txt)
- [Session configuration, events, audio and billing](https://docs.fish.audio/api-reference/endpoint/websocket/realtime.md)
- [Single-use authentication and browser negotiation](https://docs.fish.audio/developer-guide/getting-started/ephemeral-tokens.md)
- [Mint request, origin rules and duration bounds](https://docs.fish.audio/api-reference/endpoint/apikey/mint-ephemeral-token.md)
- [Inference and agent permissions](https://docs.fish.audio/developer-guide/getting-started/api-keys-and-scopes.md)

The server exchanges a bearer credential for a single-use token. The browser offers bearer and the token as subprotocols. Session updates precede continuous mono signed 16-bit PCM at 24 kHz. Speech onset interrupts queued playback. Completed function arguments receive a matching output item. Continuation is automatic. Text turns use a user item followed by an explicit response request.

## Venue time zones

The table in times.ts pairs each circuit's location, country and coordinates in data/seeds/f1-2026-calendar.json (races[].location, circuit, latitude and longitude) with the regional identifiers in the [IANA zone table](https://data.iana.org/time-zones/tzdb/zone.tab). The US entries use Pacific for Las Vegas, Central for Austin and Eastern for Miami. Montreal uses the Quebec Eastern entry. Sepang uses peninsular Malaysia. The runtime applies the zone rules for the race date.

Race instants come from races[].date. The Abu Dhabi guide's 2026 session table supplies the December day and UTC start and end columns. IndyCar raceDay is already a local calendar date. It has no time of day to convert.
