# Race weekend radio

Standalone local experiment. Keep the whole branch checkout for its read-only race records and guides. No database, site integration, deployment or merge. Use a trusted single-user machine with runtime version 24.12 or newer.

## Offline checks

From the checkout root run

```sh
cd voice-prototype
npm ci
npm run lint
npm run typecheck
npm test
npm run test:text
```

The last command rewrites RESULTS.md with expected fragments, source fields and actual answers. The questions have scripted arguments. The live variant tests question routing too. For the optional headless microphone and playback check run `npx playwright install chromium` then `npm run browser`. An existing compatible browser executable can be selected with BROWSER_BIN.

## Local demo

From the same directory run `npm run mock`. Open http://127.0.0.1:8787, start the microphone, grant access and speak for half a second. Check the scripted caller text, ticket lookup, answer and confirmation tone. Stop and restart for another turn. The simulation detects audio and always asks the same question. No speech recognition or network service is involved. Stop the server with Ctrl+C.

## Runner with scoped access

Keep FISH_API_KEY in the runner process environment only. Never put it in a file, command line, browser or diagnostic output. With that environment already injected, run the following from a fresh checkout root.

```sh
cd voice-prototype
npm ci && npm run smoke:live
```

This mints one single-use token, opens one session, sends one short St. Petersburg text question, returns requested lookup results, checks the reply and closes. The turn timeout is 25 seconds. The check accepts paraphrases that retain all required facts. It rejects missing lookups, dropped facts and unsupported quantities. No raw credentials, session frames or provider error bodies are printed. A failed mint or session stops the run. No fallback to direct key access.

The documented permissions are `tokens:mint` and `realtime:write` (Mint Client Tokens and Full Duplex). The separate Voice Agents permission `agents:session` applies to managed agent sessions. The inference endpoint does not document it as required. Stop on a permission denial and verify the preset on the runner. See DOCS.md.

For a metered browser session run `npm run live` and open the same loopback URL. Start the microphone and ask “When is the 2026 race at Silverstone?” Audio goes directly to the hosted service. Stop promptly. Billing includes silence at about $1.20 per open session hour. Browser tokens must be redeemed within 30 seconds from the exact local origin and sessions last at most five minutes. Only the single-use token is returned by the local mint endpoint. The CLI omits the browser origin and caps sessions at one minute. REALTIME_URL and REALTIME_MODEL override the secure socket URL and model identifier. Only use a trusted endpoint compatible with the same mint service.

For the optional metered full suite run `npm run test:text -- --live`. This opens up to eleven separate sessions and leaves the offline report intact. Both live commands replace the ignored RESULTS-live.md report and update it after each question. It contains the reply, lookup outputs, verdict and any failure reason. Treat the report as private. A session error stops the run and the summary distinguishes failed questions from those never run.

## Coverage and limitations

The 2026 F1 calendar provides race starts. Abu Dhabi also has practice and qualifying times. Las Vegas has no additional session times in that calendar. Race starts use the venue’s local weekday, date and time. The formatter can also supply UTC. See DOCS.md for the zone mapping. The 2027 trackers cover F1 and IndyCar ticket sales. St. Petersburg has a single-day sale window without a precise date. NASCAR answers are limited to the shared Phoenix weekend in the IndyCar guide. Guide search matches keywords in metadata.

The browser shows caller transcripts as they arrive. It buffers audio while the same checks used by the text runner compare the transcript with current records. The checks normalize common spoken numbers, currency, punctuation and dates. They can miss changes in meaning or reject unfamiliar phrasing. When validation fails the page displays the record and withholds audio. A missing lookup yields “I don't have that”. Check the log for wrong event selection.

## Private access

The server listens only on IPv4 loopback and validates the exact origin. For a remote runner use an existing authorized private tailnet tunnel forwarding local loopback port 8787 to runner loopback port 8787. Open the same loopback URL locally. Keep both ends private. Without an existing tunnel use the runner locally. Never enable public forwarding, a public hostname or a wildcard listener.
