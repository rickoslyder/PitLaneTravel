import { WebSocket } from "ws";
import { lookup } from "./data.ts";
import { ask, complete, update } from "./protocol.ts";
export function textTurn(
  question: string,
  url: string,
  token: string,
  origin?: string,
) {
  return new Promise<{ answer: string; results: string[]; failure?: string }>(
    (resolve) => {
      const socket = new WebSocket(url, ["bearer", token], {
        origin,
        handshakeTimeout: 7000,
      });
      const results: string[] = [];
      let answer = "";
      const finish = (ok = false) => {
        clearTimeout(timer);
        resolve({
          answer,
          results,
          failure: ok
            ? undefined
            : "Session failed or timed out before completion",
        });
        socket.close();
      };
      const timer = setTimeout(() => finish(), 25000);
      const send = (event: object) => socket.send(JSON.stringify(event));
      socket.on("error", () => finish());
      socket.on("close", () => finish());
      socket.on("message", async (raw) => {
        try {
          const e = JSON.parse(raw.toString());
          if (e.type === "session.created") send(update(true));
          if (e.type === "session.updated") ask(question).forEach(send);
          if (e.type === "response.function_call_arguments.done") {
            const result = await complete(e, async (name, args) =>
              lookup(name, args),
            );
            results.push(result.answer);
            send(result.event);
          }
          if (e.type === "response.output_text.delta") answer += e.delta;
          if (e.type === "response.done") {
            if (e.response.status !== "completed") finish();
            else if (
              !e.response.output.some(
                (item: { type: string }) => item.type === "function_call",
              )
            )
              finish(true);
          }
          if (e.type === "error") finish();
        } catch {
          finish();
        }
      });
    },
  );
}
