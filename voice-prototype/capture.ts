declare class AudioWorkletProcessor {
  port: MessagePort;
}
declare function registerProcessor(
  name: string,
  processor: typeof AudioWorkletProcessor,
): void;
class Capture extends AudioWorkletProcessor {
  pcm = new Int16Array(480);
  at = 0;
  process(inputs: Float32Array[][]) {
    const samples = inputs[0]?.[0];
    if (samples)
      for (const value of samples) {
        this.pcm[this.at++] = Math.max(
          -32768,
          Math.min(32767, Math.round(value * 32768)),
        );
        if (this.at === 480) {
          this.port.postMessage(this.pcm.buffer);
          this.at = 0;
        }
      }
    return true;
  }
}
registerProcessor("capture", Capture);
