"use client";

import { useState } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import { HASH_PSEUDOCODE, hashInsertSteps } from "@/algorithms/hashing";
import { motion } from "framer-motion";
import { Plus, RotateCcw } from "lucide-react";

const TABLE_SIZE = 7;

function emptyHashState() {
  return {
    buckets: Array.from({ length: TABLE_SIZE }, () => []),
    slots: Array(TABLE_SIZE).fill(null),
    count: 0,
    collisions: 0,
  };
}

export default function HashingPage() {
  const [strategy, setStrategy] = useState("chaining"); // chaining | linear | quadratic
  const [hashMode, setHashMode] = useState("modular"); // modular | universal
  const [hashState, setHashState] = useState(() => emptyHashState());
  const [keyInput, setKeyInput] = useState("25");
  const [steps, setSteps] = useState(() => [
    {
      ...emptyHashState(),
      line: 0,
      message: "Enter keys to insert and watch hash bucket mapping & collision handling.",
      stats: { "Hash Index": "-", Collisions: 0, Items: 0 },
    },
  ]);

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || hashState;
  const loadFactor = (hashState.count / TABLE_SIZE).toFixed(2);

  function handleInsert(e) {
    e.preventDefault();
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    const res = hashInsertSteps(hashState, val, {
      strategy,
      tableSize: TABLE_SIZE,
      hashMode,
      a: 3,
      b: 5,
      p: 31,
    });
    setHashState(res.nextState);
    setSteps(res.steps);
    setKeyInput(String(Math.floor(Math.random() * 90) + 10));
  }

  function handleReset(newStrategy = strategy) {
    setStrategy(newStrategy);
    const fresh = emptyHashState();
    setHashState(fresh);
    setSteps([
      {
        ...fresh,
        line: 0,
        message: `Reset hash table (${newStrategy}).`,
        stats: { "Hash Index": "-", Collisions: 0, Items: 0 },
      },
    ]);
  }

  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { k: "chaining", label: "Chaining (Linked Buckets)" },
            { k: "linear", label: "Open Addressing (Linear)" },
            { k: "quadratic", label: "Open Addressing (Quadratic)" },
          ].map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => handleReset(item.k)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                strategy === item.k
                  ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                  : "border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHashMode((m) => (m === "modular" ? "universal" : "modular"))}
            className="rounded-xl border border-purple-400/40 bg-purple-500/15 px-3 py-1.5 text-xs font-medium text-purple-200"
          >
            Hash Fn: {hashMode === "modular" ? "k mod 7" : "((3k + 5) mod 31) mod 7"}
          </button>
          <button
            type="button"
            onClick={() => handleReset(strategy)}
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <form onSubmit={handleInsert} className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          className="w-24 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-white"
        />
        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30"
        >
          <Plus className="h-3.5 w-3.5" /> Insert Key
        </button>
      </form>
    </div>
  );

  const stage = (
    <div className="space-y-3 p-2">
      <div className="hash-slots grid grid-cols-1 gap-2.5">
        {Array.from({ length: TABLE_SIZE }, (_, idx) => {
          const isPlaced = step.placedIndex === idx;
          const isCollision = step.collisionIndex === idx;
          const isActive = step.activeIndex === idx;

          return (
            <motion.div
              key={idx}
              layout
              className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                isCollision
                  ? "border-rose-400 bg-rose-500/15 shadow-[0_0_16px_rgba(244,63,94,0.25)]"
                  : isPlaced
                  ? "border-emerald-400 bg-emerald-500/15 shadow-[0_0_16px_rgba(16,185,129,0.25)]"
                  : isActive
                  ? "border-amber-400 bg-amber-500/15"
                  : "border-slate-700/70 bg-slate-950/70"
              }`}
            >
              <div className="flex h-9 w-16 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-slate-900 font-mono text-xs font-bold text-cyan-300">
                [{idx}]
              </div>

              {strategy === "chaining" ? (
                <div className="flex flex-wrap items-center gap-2">
                  {(step.buckets?.[idx] || []).length === 0 ? (
                    <span className="font-mono text-xs text-slate-500">NULL</span>
                  ) : (
                    step.buckets[idx].map((val, j) => (
                      <div key={j} className="flex items-center gap-2">
                        <span className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1 font-mono text-xs font-bold text-white">
                          {val}
                        </span>
                        {j < step.buckets[idx].length - 1 && (
                          <span className="text-cyan-400">-&gt;</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="font-mono text-sm font-bold">
                  {step.slots?.[idx] !== null && step.slots?.[idx] !== undefined ? (
                    <span className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1 text-white">
                      {step.slots[idx]}
                    </span>
                  ) : (
                    <span className="text-xs font-normal text-slate-500">EMPTY</span>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  return (
    <ModuleLayout
      title="Hashing & Hash Tables"
      subtitle="Modular & Universal hashing with Chaining and Open Addressing probing."
      badge="Extended Module 4"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={`Hashing (${strategy})`}
      pseudocodeLines={HASH_PSEUDOCODE[strategy]}
      complexity={{
        best: "O(1)",
        average: "O(1) expected",
        worst: "O(n)",
        space: "O(n + m)",
      }}
      extraTelemetry={[
        { label: "Table Size (n)", value: TABLE_SIZE },
        { label: "Load Factor (α = m/n)", value: loadFactor },
      ]}
    />
  );
}
