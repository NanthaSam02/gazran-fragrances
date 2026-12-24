// Gentle Web Audio API celesta/bell synthesizer for a 10-second "Jingle Bells" preview.
// Automatically stops and cleans up after 10,000 ms with zero external MP3 dependencies.

export const CHIME_DURATION_MS = 10000;

const BEAT = 0.275; // 32 beats ≈ 8.8s + ~1s bell decay -> cleanly wraps inside 10s

// Classic Jingle Bells chorus (E5=659.25, F5=698.46, G5=783.99, D5=587.33, C5=523.25)
const JINGLE_BELLS_NOTES = [
  // Measure 1-2: E E E | E E E
  [659.25, 0, 0.85],
  [659.25, 1, 0.85],
  [659.25, 2, 1.7],
  [659.25, 4, 0.85],
  [659.25, 5, 0.85],
  [659.25, 6, 1.7],
  // Measure 3-4: E G C. D | E - - -
  [659.25, 8, 0.9],
  [783.99, 9, 0.9],
  [523.25, 10, 1.35],
  [587.33, 11.5, 0.5],
  [659.25, 12, 3.2],
  // Measure 5-6: F F F. F | F E E E E
  [698.46, 16, 0.85],
  [698.46, 17, 0.85],
  [698.46, 18, 1.35],
  [698.46, 19.5, 0.5],
  [698.46, 20, 0.85],
  [659.25, 21, 0.85],
  [659.25, 22, 0.85],
  [659.25, 23, 0.45],
  [659.25, 23.5, 0.45],
  // Measure 7-8: E D D E | D - G -
  [659.25, 24, 0.85],
  [587.33, 25, 0.85],
  [587.33, 26, 0.85],
  [659.25, 27, 0.85],
  [587.33, 28, 1.75],
  [783.99, 30, 1.9],
];

class ChristmasChimesPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.stopTimer = null;
    this.activeNodes = [];
    this.isPlaying = false;
    this.onStateChange = null;
  }

  getAudioContextClass() {
    if (typeof window === "undefined") return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  scheduleBellTone(ctx, dest, freq, startOffsetSec, durationSec) {
    const startAt = ctx.currentTime + 0.04 + startOffsetSec;
    const stopAt = startAt + Math.max(0.28, durationSec) + 0.25;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, startAt);
    noteGain.gain.exponentialRampToValueAtTime(0.14, startAt + 0.012);
    noteGain.gain.exponentialRampToValueAtTime(0.045, startAt + 0.14);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    // Warm celesta fundamental
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startAt);

    // Soft bell octave shimmer
    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startAt);
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, startAt);

    osc1.connect(noteGain);
    osc2.connect(harmGain);
    harmGain.connect(noteGain);
    noteGain.connect(dest);

    osc1.start(startAt);
    osc2.start(startAt);
    osc1.stop(stopAt + 0.02);
    osc2.stop(stopAt + 0.02);

    this.activeNodes.push(osc1, osc2);
  }

  async play({ allowSuspendedResume = true } = {}) {
    const AudioCtx = this.getAudioContextClass();
    if (!AudioCtx) return false;

    this.stop();

    try {
      const ctx = new AudioCtx();
      if (ctx.state === "suspended" && allowSuspendedResume) {
        await ctx.resume().catch(() => {});
      }
      if (ctx.state !== "running") {
        await ctx.close().catch(() => {});
        return false;
      }

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.65, ctx.currentTime);
      // Smooth pre-stop fade out right before the 10-second cutoff
      masterGain.gain.setValueAtTime(0.65, ctx.currentTime + 9.45);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 9.95);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.activeNodes = [];
      this.isPlaying = true;
      this.onStateChange?.(true);

      JINGLE_BELLS_NOTES.forEach(([freq, beatStart, beatLen]) => {
        this.scheduleBellTone(
          ctx,
          masterGain,
          freq,
          beatStart * BEAT,
          beatLen * BEAT
        );
      });

      this.stopTimer = window.setTimeout(() => {
        this.stop();
      }, CHIME_DURATION_MS);

      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  stop() {
    if (this.stopTimer) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    const hadActive = this.isPlaying || Boolean(this.ctx);
    this.isPlaying = false;

    if (this.masterGain && this.ctx && this.ctx.state === "running") {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(
          Math.max(0.0001, this.masterGain.gain.value || 0.2),
          now
        );
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      } catch {
        // Ignore ramp errors during teardown
      }
    }

    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
    });
    this.activeNodes = [];

    if (this.ctx) {
      const closingCtx = this.ctx;
      this.ctx = null;
      this.masterGain = null;
      window.setTimeout(() => {
        closingCtx.close().catch(() => {});
      }, 65);
    }

    if (hadActive) {
      this.onStateChange?.(false);
    }
  }
}

export const christmasChimes = new ChristmasChimesPlayer();
