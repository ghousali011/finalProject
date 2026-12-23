"use client";

import { useState, useMemo } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import Tree3D from "@/components/three/Tree3D";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import {
  COMPLEXITY_PSEUDOCODE,
  generateRecursionTreeSteps,
  getGrowthData,
} from "@/algorithms/complexity";

export default function ComplexityPage() {
  const [inputText, setInputText] = useState("38, 27, 43, 3, 9, 82, 10");
  const [array, setArray] = useState([38, 27, 43, 3, 9, 82, 10]);
  const [nSlider, setNSlider] = useState(32);

  const steps = useMemo(() => generateRecursionTreeSteps(array), [array]);
  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || { nodes: [], edges: [], callStack: [] };

  const growthPoints = useMemo(() => getGrowthData(nSlider), [nSlider]);
  const maxY = Math.max(10, nSlider * nSlider);

  function handleLoad(e) {
    e.preventDefault();
    const parsed = inputText
      .split(",")
      .map((x) => Number(x.trim()))
      .filter((x) => !Number.isNaN(x))
      .slice(0, 8);
    if (parsed.length >= 2) setArray(parsed);
  }

  function toSvgPoints(key) {
    return growthPoints
      .map((pt, i) => {
        const x = 35 + (i / Math.max(1, growthPoints.length - 1)) * 320;
        const y = 175 - Math.min(1, pt[key] / maxY) * 145;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <form onSubmit={handleLoad} className="flex flex-wrap items-center gap-2">
        <label className="text-xs text-slate-300">MergeSort Array (2–8 items):</label>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="w-60 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
        >
          Build Recursion Tree
        </button>
      </form>

      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400">Big-O Scale n = {nSlider}</span>
        <input
          type="range"
          min={8}
          max={100}
          value={nSlider}
          onChange={(e) => setNSlider(Number(e.target.value))}
          className="w-32 accent-cyan-400"
        />
      </div>
    </div>
  );

  const stage = (
    <div className="space-y-4">
      <Tree3D nodes={step.nodes || []} edges={step.edges || []} heightClass="h-[340px]" />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Call Stack Frame Viewer */}
        <div className="rounded-xl border border-cyan-500/25 bg-slate-950/80 p-3">
          <div className="mb-2 text-xs font-semibold text-cyan-300">
            Active Recursion Call Stack
          </div>
          <div className="flex flex-col-reverse gap-1.5">
            {(step.callStack || []).length === 0 ? (
              <div className="text-xs text-slate-500">Call stack empty</div>
            ) : (
              step.callStack.map((frame, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-xs text-amber-100"
                >
                  {frame}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Big-O Growth Rate Comparison Chart */}
        <div className="rounded-xl border border-emerald-500/25 bg-slate-950/80 p-3">
          <div className="mb-1 flex items-center justify-between text-xs font-semibold text-emerald-300">
            <span>Asymptotic Growth Curves (n up to {nSlider})</span>
          </div>
          <svg viewBox="0 0 380 195" className="w-full">
            <line x1="35" y1="20" x2="35" y2="175" stroke="#334155" strokeWidth="1.5" />
            <line x1="35" y1="175" x2="360" y2="175" stroke="#334155" strokeWidth="1.5" />
            <polyline fill="none" stroke="#10b981" strokeWidth="2" points={toSvgPoints("o1")} />
            <polyline fill="none" stroke="#22d3ee" strokeWidth="2" points={toSvgPoints("ologn")} />
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points={toSvgPoints("on")} />
            <polyline fill="none" stroke="#f59e0b" strokeWidth="2" points={toSvgPoints("onlogn")} />
            <polyline fill="none" stroke="#ec4899" strokeWidth="2.5" points={toSvgPoints("on2")} />
          </svg>
          <div className="flex flex-wrap gap-3 text-[10px] text-slate-300">
            <span className="text-emerald-300">■ O(1)</span>
            <span className="text-cyan-300">■ O(log n)</span>
            <span className="text-sky-300">■ O(n)</span>
            <span className="text-amber-300">■ O(n log n)</span>
            <span className="text-pink-400">■ O(n²)</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ModuleLayout
      title="Asymptotic Analysis & Recursion 3D"
      subtitle="Master Theorem T(n) = 2T(n/2) + O(n), live call-stack frames, and Big-O growth curves."
      badge="Extended Module 4"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle="MergeSort Recurrence"
      pseudocodeLines={COMPLEXITY_PSEUDOCODE}
      complexity={{
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)",
        space: "O(log n) stack",
      }}
    />
  );
}
