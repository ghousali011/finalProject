"use client";

import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Speech,
} from "lucide-react";

const SPEED_OPTIONS = [0.25, 0.5, 1, 2, 4];

export default function PlaybackBar({ player }) {
  const {
    currentIndex,
    totalSteps,
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    soundEnabled,
    setSoundEnabled,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
    jumpTo,
  } = player;

  const maxIdx = Math.max(0, totalSteps - 1);

  return (
    <div className="dock cyber-panel rounded-2xl p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            title="Reset to start"
            className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-2 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={stepBackward}
            disabled={currentIndex <= 0}
            title="Step Backward"
            className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-2 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-35"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            data-play onClick={togglePlay}
            disabled={totalSteps <= 1}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.28)] transition hover:bg-cyan-500/30 disabled:opacity-40"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={stepForward}
            disabled={currentIndex >= maxIdx}
            title="Step Forward"
            className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-2 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-35"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-w-[200px] flex-1 items-center gap-3">
          <input
            type="range"
            min={0}
            max={maxIdx}
            value={Math.min(currentIndex, maxIdx)}
            onChange={(e) => jumpTo(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-cyan-400"
            aria-label="Step timeline"
          />
          <span className="whitespace-nowrap font-mono text-xs text-cyan-200">
            {totalSteps > 0 ? `${currentIndex + 1} / ${totalSteps}` : "0 / 0"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-950/70 p-0.5">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSpeed(opt)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                  speed === opt
                    ? "bg-cyan-500/25 text-cyan-200"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Voice narration"
            aria-pressed={player.voiceEnabled}
            title={player.voiceEnabled ? "Mute voice narration" : "Read this step and enable narration"}
            onClick={player.toggleVoice}
            className={`flex items-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold ${
              player.voiceEnabled
                ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 text-slate-400"
            }`}
          >
            <Speech size={16} />
            {player.voiceEnabled ? "Voice on" : "Voice off"}
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            title={soundEnabled ? "Mute step synth" : "Enable step synth"}
            className={`rounded-xl border p-2 transition ${
              soundEnabled
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                : "border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-white"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-cyan-500/15 bg-slate-950/60 px-3 py-2 text-xs text-slate-200">
        <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
        <span className="font-mono text-[11px] text-cyan-300">STEP:</span>
        <span className="text-slate-200">
          {player.voiceError && <span role="status">Voice unavailable. Use the voice button to retry. </span>}
          {currentStep?.message || "Choose an input or click an operation to begin."}
        </span>
      </div>
    </div>
  );
}
