"use client";

import { useState, useMemo } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import ArrayBars3D from "@/components/three/ArrayBars3D";
import { ArrayBoxesRow, AuxArraysPanel } from "@/components/ArrayBoxesView";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import { SORT_INFO, generateSortSteps } from "@/algorithms/sorting";
import { SEARCH_INFO, generateSearchSteps } from "@/algorithms/searching";
import { Shuffle, Sparkles, Search, BarChart3, Columns3, LayoutGrid } from "lucide-react";

const PRESETS = {
  random: () => Array.from({ length: 10 }, () => Math.floor(Math.random() * 85) + 10),
  smallRange: () => [4, 2, 2, 8, 3, 3, 1, 5, 2, 6],
  reversed: () => [92, 84, 76, 68, 60, 52, 44, 36, 28, 20],
  nearlySorted: () => [12, 18, 24, 35, 30, 42, 50, 58, 55, 68],
};

export default function SortingAndSearchingPage() {
  const [mode, setMode] = useState("sort"); // 'sort' | 'search'
  const [viewMode, setViewMode] = useState("bars"); // 'bars' | 'boxes'
  const [sortAlgo, setSortAlgo] = useState("counting");
  const [searchAlgo, setSearchAlgo] = useState("binary");
  const [array, setArray] = useState([4, 2, 2, 8, 3, 3, 1, 5, 2, 6]);
  const [customInput, setCustomInput] = useState("4, 2, 2, 8, 3, 3, 1, 5, 2, 6");
  const [searchTarget, setSearchTarget] = useState(5);

  const steps = useMemo(() => {
    if (mode === "sort") {
      return generateSortSteps(sortAlgo, array);
    }
    return generateSearchSteps(searchAlgo, array, Number(searchTarget));
  }, [mode, sortAlgo, searchAlgo, array, searchTarget]);

  const player = useVisualizerPlayer(steps);
  const info = mode === "sort" ? SORT_INFO[sortAlgo] : SEARCH_INFO[searchAlgo];
  const step = player.currentStep || { array };

  function applyCustomArray(e) {
    e.preventDefault();
    const parsed = customInput
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 999)
      .slice(0, 20);
    if (parsed.length >= 2) {
      setArray(parsed);
    }
  }

  function applyPreset(key) {
    const next = PRESETS[key]();
    setArray(next);
    setCustomInput(next.join(", "));
  }

  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Mode Switch + Representation Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => setMode("sort")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "sort"
                  ? "bg-cyan-500/25 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Sorting (11 Algorithms)
            </button>
            <button
              type="button"
              onClick={() => setMode("search")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "search"
                  ? "bg-emerald-500/25 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              Searching (Linear &amp; Binary)
            </button>
          </div>

          {/* Visual Representation Switch: 3D Vertical Bars vs Array Boxes with Data + Index */}
          <div className="flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => setViewMode("bars")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "bars"
                  ? "bg-sky-500/25 text-sky-200"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              3D Vertical Bars
            </button>
            <button
              type="button"
              onClick={() => setViewMode("boxes")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "boxes"
                  ? "bg-sky-500/25 text-sky-200"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Array Boxes (Data + Index)
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset("random")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50"
          >
            <Shuffle className="h-3.5 w-3.5 text-cyan-300" />
            Random
          </button>
          <button
            type="button"
            onClick={() => applyPreset("smallRange")}
            className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50"
          >
            Small Range (0–9)
          </button>
          <button
            type="button"
            onClick={() => applyPreset("nearlySorted")}
            className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50"
          >
            Nearly Sorted
          </button>
          <button
            type="button"
            onClick={() => applyPreset("reversed")}
            className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50"
          >
            Reversed
          </button>
        </div>
      </div>

      {/* Algorithm Selector Pills */}
      {mode === "sort" ? (
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(SORT_INFO).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortAlgo(key)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                sortAlgo === key
                  ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-700/70 bg-slate-900/60 text-slate-300 hover:border-slate-500 hover:text-white"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(SEARCH_INFO).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSearchAlgo(key)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                searchAlgo === key
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                  : "border-slate-700/70 bg-slate-900/60 text-slate-300 hover:text-white"
              }`}
            >
              {item.name}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <label className="text-xs text-slate-400">Target Key:</label>
            <input
              type="number"
              value={searchTarget}
              onChange={(e) => setSearchTarget(e.target.value)}
              className="w-24 rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-1 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Custom Input Form */}
      <form onSubmit={applyCustomArray} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="Comma-separated numbers (e.g. 4, 2, 2, 8, 3)"
          className="min-w-[240px] flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Load Array
        </button>
      </form>
    </div>
  );

  const stage = (
    <div className="space-y-3">
      {/* Main Array Representation (3D Vertical Bars OR Array Boxes with Data + Index) */}
      {viewMode === "bars" ? (
        <ArrayBars3D
          array={step.array || array}
          comparing={step.comparing || []}
          swapping={step.swapping || []}
          sorted={step.sorted || []}
          pivot={step.pivot ?? -1}
          discarded={step.discarded || []}
          pointers={step.pointers || {}}
          heightClass="h-[320px]"
        />
      ) : (
        <ArrayBoxesRow
          title={step.mainTitle || "Main Array"}
          array={step.array || array}
          comparing={step.comparing || []}
          swapping={step.swapping || []}
          sorted={step.sorted || []}
          pivot={step.pivot ?? -1}
          discarded={step.discarded || []}
          pointers={step.pointers || {}}
        />
      )}

      {/* All Secondary / Auxiliary Arrays Created in Same Frame (Count, Output, Left/Right Subarrays, Buckets) */}
      <AuxArraysPanel auxData={step.auxData} />

      {/* Color Legend */}
      <div className="flex flex-wrap items-center gap-4 px-2 pt-1 text-[11px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> Unsorted
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> Comparing / Reading
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-pink-500" /> Swapping / Writing
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-purple-500" /> Pivot / Key
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Sorted / Found
        </span>
      </div>
    </div>
  );

  return (
    <ModuleLayout
      title="Sorting & Searching 3D Studio"
      subtitle="Core Module 1 — Switch between 3D Vertical Bars or Array Boxes and watch every created array in the same frame."
      badge="Guaranteed Module 1"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={info.name}
      pseudocodeLines={info.pseudocode}
      complexity={info.complexity}
      extraTelemetry={[
        { label: "Array Length (n)", value: step.array?.length || 0 },
        {
          label: "Main Array",
          value: `[${(step.array || []).slice(0, 6).join(", ")}${
            step.array?.length > 6 ? "..." : ""
          }]`,
        },
      ]}
    />
  );
}
