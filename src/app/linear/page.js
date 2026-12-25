"use client";

import { useState } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import NodeDiagram from "./NodeDiagram";
import LinkedNodes3D from "@/components/three/LinkedNodes3D";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import {
  LINEAR_INFO,
  makeNode,
  initialStep,
  generateInsertSteps,
  generateDeleteSteps,
  generateListSearchSteps,
} from "@/algorithms/linearStructures";
import { Plus, Trash2, Search, RotateCcw } from "lucide-react";

function createInitialNodes() {
  return [makeNode(15), makeNode(32), makeNode(48), makeNode(64)];
}

export default function LinearStructuresPage() {
  const [mode, setMode] = useState("singly"); // singly | doubly | stack | queue
  const [nodes, setNodes] = useState(() => createInitialNodes());
  const [inputValue, setInputValue] = useState("75");
  const [inputIndex, setInputIndex] = useState("1");
  const [three, setThree] = useState(false);
  const [steps, setSteps] = useState(() => [initialStep(nodes, mode)]);
  const player = useVisualizerPlayer(steps, { initialSpeed: 0.5, autoPlay: true });
  const info = LINEAR_INFO[mode];
  const step = player.currentStep;

  function switchMode(newMode) {
    setMode(newMode);
    const fresh = createInitialNodes();
    setNodes(fresh);
    setSteps([initialStep(fresh, newMode)]);
  }

  function handleInsert() {
    const val = Number(inputValue);
    if (!inputValue.trim() || !Number.isFinite(val)) return;
    const idx = Number(inputIndex) || 0;
    const res = generateInsertSteps(nodes, mode, val, idx);
    setNodes(res.finalNodes);
    setSteps(res.steps);
  }

  function handleDelete() {
    const idx = Number(inputIndex) || 0;
    const res = generateDeleteSteps(nodes, mode, idx);
    setNodes(res.finalNodes);
    setSteps(res.steps);
  }

  function handleSearch() {
    const val = Number(inputValue);
    if (!inputValue.trim() || !Number.isFinite(val)) return;
    setSteps(generateListSearchSteps(nodes, mode, val));
  }

  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(LINEAR_INFO).map(([k, item]) => (
            <button
              key={k}
              type="button"
              onClick={() => switchMode(k)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mode === k
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100 shadow-[0_0_12px_rgba(16,185,129,0.22)]"
                  : "border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="switcher w-32">
          <button aria-pressed={!three} onClick={() => setThree(false)}>2D</button>
          <button aria-pressed={three} onClick={() => setThree(true)}>3D</button>
        </div>
        <button
          type="button"
          onClick={() => switchMode(mode)}
          className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset List
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <label className="text-xs text-slate-400">Value:</label>
          <input
            type="number"
            aria-label="Value" value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-20 rounded-xl border border-slate-700 bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>

        {(mode === "singly" || mode === "doubly") && (
          <div className="flex items-center gap-1.5">
            <label className="text-xs text-slate-400">Index:</label>
            <input
              type="number"
              min={0}
              max={nodes.length}
              aria-label="Index" value={inputIndex}
              onChange={(e) => setInputIndex(e.target.value)}
              className="w-16 rounded-xl border border-slate-700 bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handleInsert}
          className="flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30"
        >
          <Plus className="h-3.5 w-3.5" />
          {mode === "stack" ? "Push" : mode === "queue" ? "Enqueue" : "Insert Node"}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          className="flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {mode === "stack" ? "Pop" : mode === "queue" ? "Dequeue" : "Delete Node"}
        </button>

        <button
          type="button"
          onClick={handleSearch}
          className="flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/30"
        >
          <Search className="h-3.5 w-3.5" />
          Search / Traverse
        </button>
      </div>
    </div>
  );

  const stage = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <code className="rounded-lg bg-[var(--tint)] px-3 py-1.5">{step.code}</code>
        <span className="text-[var(--accent)]">→ next</span>
        {mode === "doubly" && <span className="text-[var(--gold)]">← prev</span>}
        {Object.entries(step.pointers).map(([key, id]) => (
          <span key={key}>{key} = {step.blocks.find(n => n.id === id)?.value ?? "NULL"}</span>
        ))}
      </div>
      {three ? <LinkedNodes3D {...step} nodes={step.blocks} mode={mode} /> : <NodeDiagram step={step} mode={mode} />}
      {/* Synchronized Array-Index View */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Sequence · {step.nodes.length} nodes
        </div>
        <div className="flex flex-wrap gap-2">
          {(step.nodes || nodes).map((n, idx) => (
            <div
              key={n.id}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-slate-900 px-2.5 py-1 font-mono text-xs"
            >
              <span className="text-[10px] text-slate-500">[{idx}]</span>
              <span className="font-bold text-cyan-200">{n.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <ModuleLayout
      title="Linked Lists, Stack & Queue"
      subtitle="Pause or step through each link change. Green marks a new node, red marks a removal."
      badge="Guaranteed Module 2"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={info.name}
      pseudocodeLines={steps.length === 1 && step.code === "ready" ? info.pseudocode : steps.map(s => s.code)}
      complexity={info.complexity}
    />
  );
}
