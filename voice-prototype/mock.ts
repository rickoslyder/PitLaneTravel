import type { WebSocket } from "ws";
export function simulate(ws: WebSocket) {
  const send = (type: string, fields: object = {}) =>
    ws.send(JSON.stringify({ type, ...fields }));
  let ready = false,
    bytes = 0,
    id = 0,
    pending = "",
    text = false;
  send("session.created");
  ws.on("message", (raw) => {
    try {
      const e = JSON.parse(raw.toString());
      if (e.type === "session.update") {
        if (
          !e.session.tools.some(
            (s: { name: string }) => s.name === "tickets",
          ) ||
          e.session.audio.input.format.rate !== 24000
        )
          throw Error();
        ready = true;
        text = e.session.output_modalities[0] === "text";
        send("session.updated", { session: e.session });
        return;
      }
      if (!ready) throw Error();
      if (
        e.type === "conversation.item.create" &&
        e.item.type === "function_call_output"
      ) {
        if (!pending || pending !== e.item.call_id) throw Error();
        pending = "";
        const answer: string = JSON.parse(e.item.output).answer;
        const delta = text
          ? answer
          : answer.replace(
              "is on sale for US$95",
              "is now available for ninety-five dollars",
            );
        send("response.created");
        send(
          text
            ? "response.output_text.delta"
            : "response.output_audio_transcript.delta",
          { delta },
        );
        if (!text) {
          const tone = Buffer.alloc(9600);
          for (let i = 0; i < 4800; i++)
            tone.writeInt16LE(
              Math.round(
                6000 *
                  Math.sin((i * Math.PI * 2) / 40) *
                  Math.sin((Math.PI * i) / 4800),
              ),
              2 * i,
            );
          send("response.output_audio.delta", {
            delta: tone.toString("base64"),
          });
          send("response.output_audio.done");
        }
        send("response.done", {
          response: { status: "completed", output: [{ type: "message" }] },
        });
        return;
      }
      if (pending) return;
      if (e.type === "input_audio_buffer.append") {
        const pcm = Buffer.from(e.audio, "base64");
        if (!pcm.length || pcm.length % 2) throw Error();
        if (!bytes && !pcm.some((b) => b)) return;
        if (!bytes) send("input_audio_buffer.speech_started");
        bytes += pcm.length;
        if (bytes < 24000) return;
        bytes = 0;
        send("input_audio_buffer.speech_stopped");
        send("input_audio_buffer.committed");
        send("conversation.item.input_audio_transcription.completed", {
          transcript: "[Scripted] St. Petersburg 2027 ticket sales?",
        });
      } else if (e.type !== "response.create") return;
      pending = `call_${++id}`;
      const item = {
        type: "function_call",
        name: "tickets",
        arguments: JSON.stringify({
          query: "St. Petersburg",
          series: "IndyCar",
          year: 2027,
        }),
        call_id: pending,
      };
      send("response.created");
      send("response.output_item.added", { item });
      send("response.function_call_arguments.done", {
        name: item.name,
        arguments: item.arguments,
        call_id: pending,
      });
      send("response.output_item.done", { item });
      send("response.done", {
        response: { status: "completed", output: [item] },
      });
    } catch {
      send("error", { error: { code: "invalid_event" } });
    }
  });
}
