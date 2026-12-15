import { verifiedReply } from "./facts.ts";
import { complete, missing, rate, update } from "./protocol.ts";
const el = (id: string) => document.getElementById(id) as HTMLElement;
const button = document.querySelector("button") as HTMLButtonElement;
const status = document.querySelector("output") as HTMLOutputElement;
const { url, live } = await (await fetch("/config")).json();
el("mode").textContent = live ? "LIVE · METERED" : "MOCK · OFFLINE";
el("hint").textContent = live
  ? "Ask about race times, tickets or nearby airports. Your audio goes to the hosted service. Stop when finished."
  : "Speak for half a second. The demo runs a scripted St. Petersburg ticket question and plays a confirmation tone. It does not recognize speech.";
button.disabled = false;
async function post(path: string, data = {}) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "X-Trip": "1", "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw Error();
  return res.json();
}
function log(id: string, line: string) {
  const div = document.createElement("div");
  div.textContent = line;
  el(id).append(div);
}
button.onclick = async () => {
  button.disabled = true;
  status.value = "Requesting microphone…";
  let stream: MediaStream | undefined,
    ws: WebSocket | undefined,
    context: AudioContext | undefined;
  let playing: AudioBufferSourceNode | undefined,
    ended = false;
  const stop = (message: string) => {
    if (ended) return;
    ended = true;
    ws?.close();
    for (const track of stream?.getTracks() ?? []) track.stop();
    context?.close();
    status.value = message;
    button.disabled = false;
    button.textContent = "Start microphone";
    button.setAttribute("aria-pressed", "false");
    button.onclick = start;
  };
  try {
    const ctx = new AudioContext({ sampleRate: rate });
    context = ctx;
    await ctx.resume();
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true },
    });
    await ctx.audioWorklet.addModule("/capture.js");
    const capture = new AudioWorkletNode(ctx, "capture");
    ctx
      .createMediaStreamSource(stream)
      .connect(capture)
      .connect(ctx.destination);
    const { token } = await post("/token");
    const socket = new WebSocket(url, ["bearer", token]);
    ws = socket;
    button.disabled = false;
    button.textContent = "Stop microphone";
    button.setAttribute("aria-pressed", "true");
    button.onclick = () => stop("Stopped");
    status.value = "Connecting…";
    socket.onclose = () => stop("Session closed");
    socket.onerror = () => stop("Connection failed");
    window.addEventListener("pagehide", () => stop("Stopped"), { once: true });
    const send = (e: object) => socket.send(JSON.stringify(e));
    let answers: string[] = [],
      guideSearch = false,
      question = "",
      transcript = "",
      audio: string[] = [],
      turn = 0;
    socket.onmessage = async (event) => {
      try {
        const e = JSON.parse(event.data);
        switch (e.type) {
          case "session.created":
            send(update(false));
            break;
          case "session.updated":
            status.value = "Listening…";
            capture.port.onmessage = ({ data }) => {
              if (socket.readyState === 1)
                send({
                  type: "input_audio_buffer.append",
                  audio: btoa(String.fromCharCode(...new Uint8Array(data))),
                });
            };
            break;
          case "input_audio_buffer.speech_started":
            turn++;
            playing?.stop();
            answers = [];
            guideSearch = false;
            question = transcript = "";
            audio = [];
            status.value = "Hearing you…";
            break;
          case "input_audio_buffer.committed":
            if (!live) capture.port.onmessage = null;
            status.value = "Checking records…";
            break;
          case "conversation.item.input_audio_transcription.completed":
            question = e.transcript;
            log("talk", `You · ${question}`);
            break;
          case "conversation.item.input_audio_transcription.failed":
            log("talk", "Caller transcript unavailable");
            break;
          case "response.function_call_arguments.done": {
            const current = turn;
            const result = await complete(
              e,
              async (name, args) =>
                (await post("/lookup", { name, args })).answer,
            );
            if (ended || turn !== current) return;
            const answer = result.answer;
            answers.push(answer);
            guideSearch ||= e.name === "search_guides";
            log("calls", `${e.name} ${e.arguments} → ${answer}`);
            send(result.event);
            break;
          }
          case "response.output_audio_transcript.delta":
            transcript += e.delta;
            break;
          case "response.output_audio.delta":
            audio.push(e.delta);
            break;
          case "response.done": {
            if (
              e.response.status === "completed" &&
              !e.response.output.some(
                (i: { type: string }) => i.type === "function_call",
              )
            ) {
              const approved = verifiedReply(
                transcript,
                answers,
                question,
                [],
                guideSearch,
              );
              log(
                "talk",
                `Radio · ${approved ? transcript : answers.join(" ") || missing}`,
              );
              if (approved && audio.length) {
                const chunks = audio.map(
                  (s) =>
                    new Int16Array(
                      Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer,
                    ),
                );
                const buffer = ctx.createBuffer(
                  1,
                  chunks.reduce((n, c) => n + c.length, 0),
                  rate,
                );
                let offset = 0;
                for (const chunk of chunks)
                  for (const sample of chunk)
                    buffer.getChannelData(0)[offset++] = sample / 32768;
                playing = ctx.createBufferSource();
                playing.buffer = buffer;
                playing.connect(ctx.destination);
                playing.start();
                status.value = live
                  ? "Listening…"
                  : "Tone played · stop to reset";
              } else status.value = "Text only · unverified audio withheld";
              answers = [];
              guideSearch = false;
            }
            transcript = "";
            audio = [];
            break;
          }
          case "error":
            stop("Session error");
            break;
        }
      } catch {
        stop("Could not process session");
      }
    };
  } catch {
    stop("Check microphone permission and local server access");
  }
};
const start = button.onclick;
