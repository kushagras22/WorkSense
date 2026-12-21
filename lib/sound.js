// Small interface sounds, made in the browser so there are no files to load.
// They stay off until someone turns them on, and the choice is remembered.
import { useSyncExternalStore } from "react";

const KEY = "ui-sounds-enabled";
const listeners = new Set();
let context;
let output;

function tone({ freq, endFreq, type = "sine", start = 0, duration, gain }) {
  const at = context.currentTime + start;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, at);
  if (endFreq) oscillator.frequency.exponentialRampToValueAtTime(endFreq, at + duration);
  volume.gain.setValueAtTime(0.0001, at);
  volume.gain.exponentialRampToValueAtTime(gain, at + 0.004);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(volume).connect(output);
  oscillator.start(at);
  oscillator.stop(at + duration + 0.02);
}

const SOUNDS = {
  click: () => {
    const freq = 1700 + 250 * Math.random();
    tone({ freq, endFreq: freq * 0.65, type: "triangle", duration: 0.032, gain: 0.1 });
  },
  light: () => tone({ freq: 420, endFreq: 900, duration: 0.16, gain: 0.14 }),
  dark: () => tone({ freq: 900, endFreq: 380, duration: 0.18, gain: 0.14 }),
  success: () =>
    [523.25, 659.25, 783.99].forEach((freq, index) =>
      tone({ freq, start: 0.08 * index, duration: 0.24, gain: 0.1 })
    ),
  error: () => {
    tone({ freq: 160, endFreq: 120, type: "square", duration: 0.14, gain: 0.05 });
    tone({ freq: 150, endFreq: 110, type: "square", start: 0.1, duration: 0.14, gain: 0.04 });
  },
};

// Storage can be blocked by the browser; sounds then simply stay off
function isEnabled() {
  try {
    return localStorage.getItem(KEY) === "true";
  } catch {
    return false;
  }
}

export function play(name) {
  if (!isEnabled()) return;
  try {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = 0.6;
      output.connect(context.destination);
    }
    if (context.state === "suspended") context.resume();
    SOUNDS[name]();
  } catch (error) {
    console.error(error);
  }
}

export function toggleSounds() {
  try {
    localStorage.setItem(KEY, String(!isEnabled()));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
  play("click");
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSoundsEnabled = () =>
  useSyncExternalStore(subscribe, isEnabled, () => false);
