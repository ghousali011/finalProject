"use client";

import { useState } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import Tree3D from "@/components/three/Tree3D";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import { layoutTreeFor3D } from "@/algorithms/bst";
import {
  RB_PSEUDOCODE,
  buildDefaultRbTree,
  rbInsertSteps,
  rbDeleteByRebuild,
} from "@/algorithms/rbTree";
import { Plus, Trash2, RotateCcw } from "lucide-react";

export default function RedBlackTreePage() {
  const [tree, setTree] = useState(() => buildDefaultRbTree());
  const [keyInput, setKeyInput] = useState("15");
  const [steps, setSteps] = useState(() => [
    {
      ...layoutTreeFor3D(buildDefaultRbTree(), {}),
      line: 0,
      message: "Red-Black Tree initialized. Insert a key to watch rotations & recoloring!",
      stats: { "Tree Nodes": 8, Rotations: 0 },
    },
  ]);

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || layoutTreeFor3D(tree, {});

  function handleInsert(e) {
    e.preventDefault();
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    const res = rbInsertSteps(tree, val);
    setTree(res.finalTree);
    setSteps(res.steps);
    setKeyInput(String(Math.floor(Math.random() * 90) + 10));
  }

  function handleDelete() {
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    const res = rbDeleteByRebuild(tree, val);
    setTree(res.finalTree);
    setSteps(res.steps);
  }

  function handleReset() {
    const fresh = buildDefaultRbTree();
    setTree(fresh);
    setSteps([
      {
        ...layoutTreeFor3D(fresh, {}),
        line: 0,
        message: "Reset Red-Black Tree to initial balanced state.",
        stats: { "Tree Nodes": 8, Rotations: 0 },
      },
    ]);
  }

  const controls = (
    <form onSubmit={handleInsert} className="flex flex-wrap items-center gap-2">
      <input
        type="number"
        value={keyInput}
        onChange={(e) => setKeyInput(e.target.value)}
        className="w-24 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-white"
      />
      <button
        type="submit"
        className="flex items-center gap-1 rounded-xl border border-red-400/50 bg-red-500/20 px-3.5 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-500/30"
      >
        <Plus className="h-3.5 w-3.5" /> RB-Insert
      </button>
      <button
        type="button"
        onClick={handleDelete}
        className="flex items-center gap-1 rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/25"
      >
        <Trash2 className="h-3.5 w-3.5" /> Delete Key
      </button>
      <button
        type="button"
        onClick={handleReset}
        className="ml-auto flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50"
      >
        <RotateCcw className="h-3.5 w-3.5" /> Reset RB-Tree
      </button>
    </form>
  );

  const stage = (
    <div className="space-y-2">
      <Tree3D nodes={step.nodes || []} edges={step.edges || []} />
      <div className="flex flex-wrap gap-4 px-2 text-[11px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-500" /> RED Node
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-slate-400 bg-slate-800" /> BLACK Node
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-amber-500" /> Active Fixup Node
        </span>
      </div>
    </div>
  );

  return (
    <ModuleLayout
      title="Red-Black Trees 3D"
      subtitle="Self-balancing BST with Left/Right rotations and Case 1/2/3 recoloring fixup."
      badge="Extended Module 7"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle="RB-Insert & Fixup"
      pseudocodeLines={RB_PSEUDOCODE}
      complexity={{
        best: "O(log n)",
        average: "O(log n)",
        worst: "O(log n) guaranteed",
        space: "O(n)",
      }}
    />
  );
}
