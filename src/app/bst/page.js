"use client";

import { useState } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import TreeDiagram from "./TreeDiagram";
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

const example = [50, 30, 70, 20, 40, 60, 80];

function buildBst(values = example) {
  let root = null;
  values.forEach((k) => {
    root = insertPlainBst(root, k);
  });
  return root;
}

export default function BstPage() {
  const [tree, setTree] = useState(() => buildBst());
  const [keyInput, setKeyInput] = useState("40");
  const [values, setValues] = useState(example.join(", "));
  const [error, setError] = useState("");
  const [show3D, setShow3D] = useState(false);
  const [opType, setOpType] = useState("search");
  const [steps, setSteps] = useState(() => [
    {
      ...layoutTreeFor3D(tree, {}),
      line: 0,
      message: "BST ready with 7 nodes. Insert, Search, Delete, or run a Traversal!",
      stats: { Comparisons: 0, "Tree Nodes": 7 },
    },
  ]);

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || layoutTreeFor3D(tree, {});

  function handleInsert() {
    const val = Number(keyInput);
    if (!keyInput.trim() || !Number.isFinite(val)) return;
    setOpType("insert");
    const res = bstInsertSteps(tree, val);
    setTree(res.finalTree);
    setSteps(res.steps);
    setKeyInput(String(Math.floor(Math.random() * 90) + 10));
  }

  function handleSearch() {
    const val = Number(keyInput);
    if (!keyInput.trim() || !Number.isFinite(val)) return;
    setOpType("search");
    setSteps(bstSearchSteps(tree, val));
  }

  function handleDelete() {
    const val = Number(keyInput);
    if (!keyInput.trim() || !Number.isFinite(val)) return;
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
    if (!keyInput.trim() || !Number.isFinite(val)) return;
    setOpType("traverse");
    setSteps(bstSuccessorPredecessorSteps(tree, val, type));
  }

  function handleReset(keys = example) {
    const fresh = buildBst(keys);
    setError("");
    setOpType("search");
    setValues(keys.join(", "));
    setTree(fresh);
    setSteps([
      {
        ...layoutTreeFor3D(fresh),
        line: 0,
        message: `Root is ${fresh.key}. Enter a key and select Search to trace its path.`,
        stats: { Comparisons: 0, "Tree Nodes": countNodes(fresh) },
      },
    ]);
  }

  function buildFromInput(event) {
    event.preventDefault();
    const keys = values.trim().split(/[,\s]+/).map(Number);
    if (!values.trim() || /^,|,$/.test(values.trim()) || keys.length > 31 ||
        !keys.every(Number.isSafeInteger) || new Set(keys).size !== keys.length) {
      setError("Enter 1–31 distinct integers separated by commas or spaces.");
      return;
    }
    handleReset(keys);
  }

  const controls = (
    <div className="space-y-3">
      <form onSubmit={buildFromInput} className="flex flex-wrap items-center gap-2 text-sm">
        <label htmlFor="bst-values">Insertion order</label>
        <input id="bst-values" value={values} onChange={event => setValues(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono" />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-[#fff]">Build tree</button>
      </form>
      {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          className="w-24 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
          aria-label="Key"
          onKeyDown={event => { if (event.key === "Enter") handleSearch(); }}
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
          onClick={() => handleReset()}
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>↙ Smaller keys go left · Larger keys go right ↘</span>
        <div className="switcher w-44">
          <button aria-pressed={!show3D} onClick={() => setShow3D(false)}>Tree</button>
          <button aria-pressed={show3D} onClick={() => setShow3D(true)}>3D</button>
        </div>
      </div>
      {step.search && (
        <div role="status" className="flex flex-wrap gap-3 rounded-lg bg-[var(--tint)] p-3 text-sm">
          <strong>Find {step.search.target}</strong>
          <span>{[...step.search.keys, ...(step.search.missing ? ["∅"] : [])].join(" → ")}</span>
          <strong className="text-[var(--gold)]">{step.message}</strong>
        </div>
      )}
      {show3D ? <Tree3D nodes={step.nodes} edges={step.edges} /> : <TreeDiagram step={step} />}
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
      title="Binary Search Tree (BST)"
      subtitle="The first key becomes the root. Search for a key, then press Play or step through each comparison."
      badge="Module 3"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={`BST (${opType})`}
      pseudocodeLines={BST_PSEUDOCODE[opType]}
      complexity={{
        best: opType === "search" ? "O(1)" : "O(log n)",
        average: "O(log n)",
        worst: "O(n) skewed",
        space: "O(n)",
      }}
    />
  );
}
