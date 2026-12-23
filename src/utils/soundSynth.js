// Simple Web Audio API synthesizer for optional subtle tones during step playback.
// Keeps everything dependency-free and easy to explain.

let audioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a short tone whose pitch depends on the given numeric value.
 */
export function playStepTone(value = 50, type = "compare") {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Map value (0..120) to pleasant musical frequency range (220Hz..880Hz)
  const clamped = Math.max(1, Math.min(120, Number(value) || 40));
  const freq = 220 + (clamped / 120) * 620;

  osc.type = type === "swap" ? "triangle" : type === "done" ? "sine" : "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(0.05, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.085);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.09);
}
