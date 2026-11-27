// Renders the reminder chime to src-tauri/resources/chime.wav.
//
// The Windows build plays the chime with Web Audio (src/lib/chime.ts); macOS
// blocks audio in the reminder window because it is shown without a click, so
// Rust plays this file with afplay instead. The synthesis below mirrors
// src/lib/chime.ts exactly — keep the two in step if the chime changes.
//
// Run: node scripts/generate-chime.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SAMPLE_RATE = 44_100;
const MASTER_GAIN = 0.9;
// A native alert is heard over other audio, so the file is normalised to about
// -6 dBFS. The web chime stays at its original level; the timbre is the same.
const TARGET_PEAK = 0.5;
const START_DELAY = 0.02;
const ATTACK = 0.012;
const SILENCE = 0.0001;

// C6 then G6, each a sine with two soft overtones and an exponential decay.
const NOTES = [
  { frequency: 1046.5, at: 0, duration: 0.5 },
  { frequency: 1568.0, at: 0.11, duration: 0.62 },
];
const PARTIALS = [
  { ratio: 1, level: 1 },
  { ratio: 2, level: 0.16 },
  { ratio: 3, level: 0.05 },
];

const TAIL = 0.05;
const length = START_DELAY + NOTES[NOTES.length - 1].at + NOTES[NOTES.length - 1].duration + TAIL;
const frames = Math.ceil(length * SAMPLE_RATE);
const samples = new Float64Array(frames);

/** Web Audio's exponentialRampToValueAtTime, sampled. */
function exponentialRamp(from, to, start, end, at) {
  if (at <= start) return from;
  if (at >= end) return to;
  return from * Math.pow(to / from, (at - start) / (end - start));
}

for (const note of NOTES) {
  const noteStart = START_DELAY + note.at;
  const noteEnd = noteStart + note.duration;
  const stop = noteEnd + TAIL;
  const firstFrame = Math.floor(noteStart * SAMPLE_RATE);
  const lastFrame = Math.min(frames, Math.ceil(stop * SAMPLE_RATE));

  for (const partial of PARTIALS) {
    const peak = 0.11 * partial.level;
    const omega = 2 * Math.PI * note.frequency * partial.ratio;

    for (let frame = firstFrame; frame < lastFrame; frame += 1) {
      const at = frame / SAMPLE_RATE;
      if (at < noteStart || at >= stop) continue;
      const envelope =
        at <= noteStart + ATTACK
          ? exponentialRamp(SILENCE, peak, noteStart, noteStart + ATTACK, at)
          : exponentialRamp(peak, SILENCE, noteStart + ATTACK, noteEnd, at);
      samples[frame] += Math.sin(omega * (at - noteStart)) * envelope;
    }
  }
}

const data = Buffer.alloc(frames * 2);
let peak = 0;
for (let frame = 0; frame < frames; frame += 1) peak = Math.max(peak, Math.abs(samples[frame]));
const normalise = peak > 0 ? TARGET_PEAK / (peak * MASTER_GAIN) : 1;

for (let frame = 0; frame < frames; frame += 1) {
  // 5 ms fade at the end so the file never ends on a hard edge
  const remaining = frames - frame;
  const fade = Math.min(1, remaining / (0.005 * SAMPLE_RATE));
  const value = Math.max(-1, Math.min(1, samples[frame] * MASTER_GAIN * normalise * fade));
  data.writeInt16LE(Math.round(value * 32_767), frame * 2);
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(SAMPLE_RATE, 24);
header.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
header.writeUInt16LE(2, 32); // block align
header.writeUInt16LE(16, 34); // bits per sample
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

const target = resolve(dirname(fileURLToPath(import.meta.url)), "../src-tauri/resources/chime.wav");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, Buffer.concat([header, data]));
console.log(`wrote ${target} (${(header.length + data.length) / 1024} KiB, ${length.toFixed(2)}s)`);
