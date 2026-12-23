"use client";

import { useState } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import Tree3D from "@/components/three/Tree3D";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import {
  BST_PSEUDOCODE,
  insertPlainBst,
  layoutTreeFor3D,
  bstInsertSteps,
  bstSearchSteps,
  bstDeleteSteps,
  bstTraversalSteps,
  bstExtremumOrNeighborSteps,
  bstSuccessorPredecessorSteps,
  countNodes,
} from "@/algorithms/bst";
import { Plus, Search, Trash2, RotateCcw } from "lucide-react";

function buildDefaultBst() {
  let root = null;
  [50, 30, 70, 20, 40, 60, 80].forEach((k) => {
    root = insertPlainBst(root, k);
  });
  return root;
}

export default function BstPage() {
  const [tree, setTree] = useState(() => buildDefaultBst());
  const [keyInput, setKeyInput] = useState("35");
  const [opType, setOpType] = useState("insert");
  const [steps, setSteps] = useState(() => [
    {
      ...layoutTreeFor3D(buildDefaultBst(), {}),
      line: 0,
      message: "BST ready with 7 nodes. Insert, Search, Delete, or run a Traversal!",
      stats: { Comparisons: 0, "Tree Nodes": 7 },
    },
  ]);

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || layoutTreeFor3D(tree, {});

  function handleInsert() {
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    setOpType("insert");
    const res = bstInsertSteps(tree, val);
    setTree(res.finalTree);
    setSteps(res.steps);
    setKeyInput(String(Math.floor(Math.random() * 90) + 10));
  }

  function handleSearch() {
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    setOpType("search");
    setSteps(bstSearchSteps(tree, val));
  }

  function handleDelete() {
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    setOpType("delete");
    const res = bstDeleteSteps(tree, val);
    setTree(res.finalTree);
    setSteps(res.steps);
  }

  function handleTraversal(order) {
    setOpType("traverse");
    setSteps(bstTraversalSteps(tree, order));
  }

  function handleExtremum(mode) {
    setOpType("traverse");
    setSteps(bstExtremumOrNeighborSteps(tree, mode));
  }

  function handleNeighbor(type) {
    const val = Number(keyInput);
    if (Number.isNaN(val)) return;
    setOpType("traverse");
    setSteps(bstSuccessorPredecessorSteps(tree, val, type));
  }

  function handleReset() {
    const fresh = buildDefaultBst();
    setTree(fresh);
    setSteps([
      {
        ...layoutTreeFor3D(fresh, {}),
        line: 0,
        message: "Reset BST to default balanced state.",
        stats: { Comparisons: 0, "Tree Nodes": countNodes(fresh) },
      },
    ]);
  }

  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          className="w-24 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
          placeholder="Key"
        />
        <button
          type="button"
          onClick={handleInsert}
          className="flex items-center gap-1 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30"
        >
          <Plus className="h-3.5 w-3.5" /> Insert
        </button>
        <button
          type="button"
          onClick={handleSearch}
          className="flex items-center gap-1 rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
        >
          <Search className="h-3.5 w-3.5" /> Search
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="flex items-center gap-1 rounded-xl border border-rose-400/50 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="ml-auto flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset BST
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handleTraversal("inorder")}
          className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
        >
          In-Order
        </button>
        <button
          type="button"
          onClick={() => handleTraversal("preorder")}
          className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
        >
          Pre-Order
        </button>
        <button
          type="button"
          onClick={() => handleTraversal("postorder")}
          className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
        >
          Post-Order
        </button>
        <button
          type="button"
          onClick={() => handleExtremum("min")}
          className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400/50"
        >
          Tree Min
        </button>
        <button
          type="button"
          onClick={() => handleExtremum("max")}
          className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400/50"
        >
          Tree Max
        </button>
        <button
          type="button"
          onClick={() => handleNeighbor("successor")}
          className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400/50"
        >
          Successor(Key)
        </button>
        <button
          type="button"
          onClick={() => handleNeighbor("predecessor")}
          className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400/50"
        >
          Predecessor(Key)
        </button>
      </div>
    </div>
  );

  const stage = (
    <div className="space-y-3">
      <Tree3D nodes={step.nodes || []} edges={step.edges || []} />
      {step.output && (
        <div className="rounded-xl border border-violet-400/30 bg-slate-950/80 p-3">
          <div className="mb-1 text-[11px] font-semibold uppercase text-violet-300">
            Traversal Output Sequence
          </div>
          <div className="font-mono text-sm font-bold text-white">
            [{step.output.join(" -> ")}]
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ModuleLayout
      title="Binary Search Tree (BST) 3D"
      subtitle="Core Module 3 — Search, Insert, 0/1/2-child Delete, Min/Max, Successor/Predecessor & Traversals."
      badge="Guaranteed Module 3"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={`BST (${opType})`}
      pseudocodeLines={BST_PSEUDOCODE[opType]}
      complexity={{
        best: "O(log n)",
        average: "O(log n)",
        worst: "O(n) skewed",
        space: "O(n)",
      }}
    />
  );
}
