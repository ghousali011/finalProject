"use client";

import { useState, useMemo } from "react";
import GraphEditor from "@/components/GraphEditor";
import ModuleLayout from "@/components/hud/ModuleLayout";
import Graph3D from "@/components/three/Graph3D";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import {
  MST_GRAPH_DEFAULT,
  MST_PSEUDOCODE,
  generatePrimSteps,
  generateKruskalSteps,
} from "@/algorithms/mst";

export default function MstPage() {
  const [algo, setAlgo] = useState("prim"); // prim | kruskal
  const [startNode, setStartNode] = useState("A");

  const [graph, setGraph] = useState(MST_GRAPH_DEFAULT);

  function applyGraph(next) {
    setGraph(next);
    if (!next.nodes.some(node => node.id === startNode)) setStartNode(next.nodes[0].id);
  }

  const steps = useMemo(() => {
    if (algo === "prim") return generatePrimSteps(graph, startNode);
    return generateKruskalSteps(graph);
  }, [graph, algo, startNode]);

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || {
    nodes: graph.nodes.map((n) => ({ ...n, state: "unvisited" })),
    edges: graph.edges.map((e) => ({ ...e, directed: false, state: "default" })),
  };

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAlgo("prim")}
          className={`rounded-xl border px-4 py-1.5 text-xs font-semibold transition ${
            algo === "prim"
              ? "border-teal-400/60 bg-teal-500/20 text-teal-100"
              : "border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
          }`}
        >
          Prim&apos;s Algorithm (Cut &amp; Min Key)
        </button>
        <button
          type="button"
          onClick={() => setAlgo("kruskal")}
          className={`rounded-xl border px-4 py-1.5 text-xs font-semibold transition ${
            algo === "kruskal"
              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
              : "border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
          }`}
        >
          Kruskal&apos;s Algorithm (Sorted Edges + Union-Find)
        </button>
      </div>

      <GraphEditor weighted example={MST_GRAPH_DEFAULT} graph={graph} onApply={applyGraph} />
      {algo === "prim" && (
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Root Vertex:</label>
          <select
            aria-label="Root vertex"
            value={startNode}
            onChange={(e) => setStartNode(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
          >
            {graph.nodes.map((n) => (
              <option key={n.id} value={n.id}>{n.id}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );

  const stage = (
    <div className="space-y-3">
      <Graph3D nodes={step.nodes || []} edges={step.edges || []} />

      {algo === "prim" && step.keyTable && (
        <div className="rounded-xl border border-teal-400/25 bg-slate-950/80 p-3">
          <div className="mb-2 text-xs font-semibold text-teal-300">
            Prim&apos;s Priority Queue Keys &amp; Parents
          </div>
          <div className="grid max-h-36 grid-cols-3 gap-2 overflow-auto sm:grid-cols-6">
            {step.keyTable.map((row) => (
              <div
                key={row.id}
                className={`rounded-lg border p-2 font-mono text-xs ${
                  row.inMst
                    ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-100"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                <div className="font-bold">Node {row.id}</div>
                <div>key: {row.key}</div>
                <div className="text-[11px] text-slate-400">parent: {row.parent}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {algo === "kruskal" && step.sortedEdges && (
        <div className="rounded-xl border border-emerald-400/25 bg-slate-950/80 p-3">
          <div className="mb-2 text-xs font-semibold text-emerald-300">
            Sorted Edges &amp; Disjoint-Set (Union-Find) Status
          </div>
          <div className="flex max-h-32 flex-wrap gap-2 overflow-auto">
            {step.sortedEdges.map((e, idx) => (
              <div
                key={idx}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${
                  e.status === "accepted"
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                    : e.status === "rejected"
                    ? "border-rose-400/60 bg-rose-500/15 text-rose-200 line-through"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {e.from}—{e.to} (w={e.weight})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ModuleLayout
      title="Minimum Spanning Trees (MST) 3D"
      subtitle="Prim's Cut & Light-Edge growth and Kruskal's greedy edges with Union-Find cycle detection."
      badge="Extended Module 7"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={algo === "prim" ? "Prim's Algorithm" : "Kruskal's Algorithm"}
      pseudocodeLines={MST_PSEUDOCODE[algo]}
      complexity={{
        best: "O(E log V)",
        average: "O(E log V)",
        worst: "O(E log V)",
        space: "O(V + E)",
      }}
    />
  );
}
