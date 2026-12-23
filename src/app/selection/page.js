"use client";

import { useState, useMemo } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import ArrayBars3D from "@/components/three/ArrayBars3D";
import { ArrayBoxesRow } from "@/components/ArrayBoxesView";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import { SELECT_INFO, generateSelectSteps } from "@/algorithms/selection";
import { Shuffle, Columns3, LayoutGrid } from "lucide-react";

export default function SelectionPage() {
  const [algo, setAlgo] = useState("medianOfMedians");
  const [viewMode, setViewMode] = useState("bars");
  const [array, setArray] = useState([42, 17, 89, 12, 65, 31, 74, 9, 53, 28, 81, 36]);
  const [kRank, setKRank] = useState(4);

  const steps = useMemo(() => generateSelectSteps(algo, array, Number(kRank)), [algo, array, kRank]);
  const player = useVisualizerPlayer(steps);
  const info = SELECT_INFO[algo];
  const step = player.currentStep || { array };

  function randomize() {
    const next = Array.from({ length: 12 }, () => Math.floor(Math.random() * 85) + 8);
    setArray(next);
  }

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(SELECT_INFO).map(([k, item]) => (
          <button
            key={k}
            type="button"
            onClick={() => setAlgo(k)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              algo === k
                ? "border-rose-400/60 bg-rose-500/20 text-rose-100"
                : "border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
            }`}
          >
            {item.name}
          </button>
        ))}

        <div className="flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => setViewMode("bars")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              viewMode === "bars" ? "bg-sky-500/25 text-sky-200" : "text-slate-400"
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" /> 3D Bars
          </button>
          <button
            type="button"
            onClick={() => setViewMode("boxes")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              viewMode === "boxes" ? "bg-sky-500/25 text-sky-200" : "text-slate-400"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Array Boxes
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-300">Find k-th smallest (k):</label>
          <input
            type="number"
            min={1}
            max={array.length}
            value={kRank}
            onChange={(e) => setKRank(Math.max(1, Math.min(array.length, Number(e.target.value) || 1)))}
            className="w-16 rounded-xl border border-slate-700 bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs text-white"
          />
        </div>
        <button
          type="button"
          onClick={randomize}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400/50"
        >
          <Shuffle className="h-3.5 w-3.5 text-cyan-300" />
          New Array
        </button>
      </div>
    </div>
  );

  const stage = (
    <div className="space-y-3">
      {viewMode === "bars" ? (
        <ArrayBars3D
          array={step.array || array}
          comparing={step.comparing || []}
          sorted={step.sorted || []}
          pivot={step.pivot ?? -1}
          discarded={step.discarded || []}
          pointers={step.pointers || {}}
        />
      ) : (
        <ArrayBoxesRow
          title="Selection Array"
          array={step.array || array}
          comparing={step.comparing || []}
          sorted={step.sorted || []}
          pivot={step.pivot ?? -1}
          discarded={step.discarded || []}
          pointers={step.pointers || {}}
        />
      )}
      {step.groups && (
        <div className="rounded-xl border border-rose-400/25 bg-slate-950/80 p-3">
          <div className="mb-2 text-xs font-semibold text-rose-300">
            Groups of 5 &amp; Selected Medians
          </div>
          <div className="flex flex-wrap gap-3">
            {step.groups.map((grp, idx) => (
              <div key={idx} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs">
                <div className="text-[10px] text-slate-400">Group {idx + 1}</div>
                <div className="text-slate-200">[{grp.join(", ")}]</div>
                <div className="text-[11px] font-bold text-amber-300">
                  median = {step.medians[idx]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ModuleLayout
      title="Order Statistics (k-Select) 3D"
      subtitle="Find the k-th smallest element in O(n) expected / worst-case time without sorting the entire array."
      badge="Extended Module 5"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={info.name}
      pseudocodeLines={info.pseudocode}
      complexity={info.complexity}
    />
  );
}
