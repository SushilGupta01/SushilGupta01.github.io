import { useCallback, useEffect, useRef, useState } from "react";
import { to } from "../../lib/paths";
import { CLIP, COUNT, RATE } from "./data";

type Status = "idle" | "loading" | "playing" | "failed";

/** Undo 8-bit mu-law, the companding used to store the recordings (see scripts/data/build_signal.py). */
function expand(bytes: Uint8Array): Float32Array<ArrayBuffer> {
  const out = new Float32Array(bytes.length);
  const fade = RATE * 0.006;
  for (let i = 0; i < bytes.length; i++) {
    const y = (bytes[i]! / 255) * 2 - 1;
    const at = i % CLIP;
    const edge = Math.min(1, at / fade, (CLIP - 1 - at) / fade);
    out[i] = ((Math.sign(y) * (256 ** Math.abs(y) - 1)) / 255) * edge;
  }
  return out;
}

/** Plays the 26 recordings in order and reports which one is sounding. */
export function useBearingAudio(onRecording: (index: number | null) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const audio = useRef<{ context: AudioContext; buffer: AudioBuffer } | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
  }, []);

  const play = useCallback(async () => {
    try {
      setStatus("loading");
      if (!audio.current) {
        const context = new AudioContext();
        const response = await fetch(to("/data/bearing.ulaw"));
        if (!response.ok) throw new Error(`Recording request failed: ${response.status}`);
        const samples = expand(new Uint8Array(await response.arrayBuffer()));
        const buffer = context.createBuffer(1, samples.length, RATE);
        buffer.copyToChannel(samples, 0);
        audio.current = { context, buffer };
      }
      const { context, buffer } = audio.current;
      await context.resume();

      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = 0.85;
      source.buffer = buffer;
      source.connect(gain).connect(context.destination);

      const startedAt = context.currentTime + 0.05;
      let frame = 0;
      const follow = () => {
        const index = Math.floor(((context.currentTime - startedAt) * RATE) / CLIP);
        if (index >= 0 && index < COUNT) onRecording(index);
        frame = requestAnimationFrame(follow);
      };
      const finish = () => {
        cancelAnimationFrame(frame);
        source.onended = null;
        setStatus("idle");
        onRecording(null);
      };
      source.onended = finish;
      stopRef.current = () => {
        finish();
        source.stop();
      };
      source.start(startedAt);
      follow();
      setStatus("playing");
    } catch (error) {
      console.warn(error);
      setStatus("failed");
    }
  }, [onRecording]);

  useEffect(
    () => () => {
      stop();
      void audio.current?.context.close();
      audio.current = null;
    },
    [stop],
  );

  return { status, play, stop };
}
