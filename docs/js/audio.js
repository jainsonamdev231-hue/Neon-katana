// LAYER 3: Procedural Web Audio Synthesizer (Zero Audio File Downloads)
import { cfg } from "./config.js";

let ctx = null;
let beatStep = 0;

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch (_) {}
}

function tone(freqStart, freqEnd, duration, wave = "sawtooth", vol = 0.08, delay = 0) {
  if (!cfg.sound) return;
  unlockAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(24, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch (_) {}
}

export const SFX = {
  whoosh:     () => tone(340, 95, 0.09, "sine", 0.07),
  lightHit:   () => tone(210, 58, 0.11, "sawtooth", 0.10),
  heavyHit:   () => { tone(135, 32, 0.20, "square", 0.13); tone(85, 28, 0.24, "sine", 0.12); },
  block:      () => tone(660, 240, 0.08, "triangle", 0.09),
  guardBreak: () => { tone(520, 75, 0.24, "sawtooth", 0.14); tone(190, 45, 0.28, "square", 0.11, 0.04); },
  parry:      () => { tone(1480, 920, 0.26, "triangle", 0.14); tone(1120, 1680, 0.18, "sine", 0.10, 0.03); },
  weakness:   () => { tone(820, 1240, 0.12, "triangle", 0.11); tone(240, 55, 0.18, "sawtooth", 0.12); },
  dash:       () => tone(390, 140, 0.08, "sine", 0.08),
  jump:       () => tone(220, 410, 0.08, "sine", 0.06),
  wave:       () => tone(520, 130, 0.22, "sawtooth", 0.11),
  transform:  () => { tone(160, 640, 0.32, "sawtooth", 0.11); tone(320, 960, 0.36, "triangle", 0.08, 0.08); },
  domain:     () => { tone(110, 28, 0.65, "sawtooth", 0.16); tone(620, 140, 0.45, "sine", 0.11, 0.08); },
  secretArt:  () => { tone(440, 1320, 0.28, "triangle", 0.14); tone(140, 36, 0.50, "sawtooth", 0.15, 0.10); },
  ko:         () => { tone(120, 24, 0.72, "sawtooth", 0.17); tone(70, 22, 0.80, "sine", 0.15, 0.06); },
  uiClick:    () => tone(480, 320, 0.05, "sine", 0.05)
};

// Dynamic Taiko Drum + Dark Synth Pulse (called every 16 frames during combat)
export function stepBGM(inDomain = false) {
  if (!cfg.bgm || !cfg.sound || !ctx || ctx.state !== "running") return;
  const bassNotes = inDomain
    ? [49, 49, 55, 49, 65.4, 49, 58.3, 46.2]
    : [55, 55, 65.4, 55, 73.4, 55, 61.7, 49];
  const note = bassNotes[beatStep % bassNotes.length];

  if (beatStep % 4 === 0 || beatStep % 8 === 3) {
    tone(inDomain ? 110 : 94, 34, 0.16, "sine", 0.075);
  }
  if (beatStep % 2 === 1) {
    tone(680, 220, 0.035, "triangle", 0.018);
  }
  tone(note, note * 0.92, 0.15, "sawtooth", 0.025);
  beatStep++;
}
