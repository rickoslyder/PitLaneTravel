# Protocol references

Read December 15, 2026.

- [Documentation index](https://docs.fish.audio/llms.txt)
- [Session configuration, events, audio and billing](https://docs.fish.audio/api-reference/endpoint/websocket/realtime.md)
- [Single-use authentication and browser negotiation](https://docs.fish.audio/developer-guide/getting-started/ephemeral-tokens.md)
- [Mint request, origin rules and duration bounds](https://docs.fish.audio/api-reference/endpoint/apikey/mint-ephemeral-token.md)
- [Inference and agent permissions](https://docs.fish.audio/developer-guide/getting-started/api-keys-and-scopes.md)

The server exchanges a bearer credential for a single-use token. The browser offers bearer and the token as subprotocols. Session updates precede continuous mono signed 16-bit PCM at 24 kHz. Speech onset interrupts queued playback. Completed function arguments receive a matching output item. Continuation is automatic. Text turns use a user item followed by an explicit response request.
