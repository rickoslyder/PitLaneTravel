import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { WebSocketServer } from "ws";
import { endpoint, mint, requireKey } from "./auth.ts";
import { lookup } from "./data.ts";
import { simulate } from "./mock.ts";

export async function start(live = false, port = 0) {
  if (live) requireKey();
  const sockets = new WebSocketServer({
    noServer: true,
    maxPayload: 256 * 1024,
  });
  const tokens = new Set<string>();
  let origin = "";
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Frame-Options", "DENY");
    const fail = (code: number) => {
      res.writeHead(code);
      res.end();
    };
    if (`http://${req.headers.host}` !== origin) return fail(403);
    try {
      if (req.method === "POST") {
        if (req.headers.origin !== origin || req.headers["x-trip"] !== "1")
          return fail(403);
        res.setHeader("Content-Type", "application/json");
        if (req.url === "/token") {
          if (live)
            return res.end(JSON.stringify({ token: await mint(origin) }));
          const token = `mock-${crypto.randomUUID()}`;
          tokens.add(token);
          setTimeout(() => tokens.delete(token), 30000).unref();
          return res.end(JSON.stringify({ token }));
        }
        if (req.url === "/lookup") {
          let body = "";
          req.setEncoding("utf8");
          for await (const part of req) {
            body += part;
            if (body.length > 4096) return fail(413);
          }
          const { name, args } = JSON.parse(body);
          return res.end(JSON.stringify({ answer: lookup(name, args) }));
        }
      } else if (req.method === "GET") {
        if (req.url === "/config") {
          res.setHeader("Content-Type", "application/json");
          return res.end(
            JSON.stringify({
              live,
              url: live
                ? endpoint()
                : `${origin.replace("http:", "ws:")}/realtime`,
            }),
          );
        }
        if (req.url === "/") {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          return res.end(readFileSync(new URL("index.html", import.meta.url)));
        }
        if (
          req.url === "/capture.js" ||
          req.url === "/page.js" ||
          req.url === "/facts.js" ||
          req.url === "/protocol.js"
        ) {
          res.setHeader("Content-Type", "text/javascript");
          return res.end(
            stripTypeScriptTypes(
              readFileSync(
                new URL(`.${req.url.replace(".js", ".ts")}`, import.meta.url),
                "utf8",
              ),
            )
              .replace("./protocol.ts", "./protocol.js")
              .replace("./facts.ts", "./facts.js"),
          );
        }
      }
      fail(404);
    } catch {
      fail(502);
    }
  });
  server.on("upgrade", (req, socket, head) => {
    const [scheme, token] =
      req.headers["sec-websocket-protocol"]?.split(/, */) ?? [];
    if (
      live ||
      req.url !== "/realtime" ||
      req.headers.origin !== origin ||
      scheme !== "bearer" ||
      !tokens.delete(token)
    )
      return socket.destroy();
    sockets.handleUpgrade(req, socket, head, simulate);
  });
  await new Promise<void>((resolve, reject) =>
    server.once("error", reject).listen(port, "127.0.0.1", resolve),
  );
  const address = server.address();
  if (!address || typeof address === "string") throw Error("No local address");
  origin = `http://127.0.0.1:${address.port}`;
  return {
    origin,
    close() {
      for (const socket of sockets.clients) socket.terminate();
      sockets.close();
      server.close();
    },
  };
}
if (import.meta.main)
  console.log((await start(process.argv.includes("--live"), 8787)).origin);
