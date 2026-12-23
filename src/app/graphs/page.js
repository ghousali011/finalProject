"use client";

import { useState, useMemo } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import Graph3D from "@/components/three/Graph3D";
import { useVisualizerPlayer } from "@/hooks/useVisualizerPlayer";
import {
  GRAPH_PRESETS,
  GRAPH_PSEUDOCODE,
  buildAdjacency,
  generateGraphSteps,
} from "@/algorithms/graphs";

export default function GraphsPage() {
  const [presetKey, setPresetKey] = useState("general");
  const [algo, setAlgo] = useState("bfs"); // bfs | dfs | topo | bipartite
  const [startNode, setStartNode] = useState("A");
  const [customEdgeFrom, setCustomEdgeFrom] = useState("A");
  const [customEdgeTo, setCustomEdgeTo] = useState("C");
  const [extraEdges, setExtraEdges] = useState([]);

  const activeGraph = useMemo(() => {
    const base = GRAPH_PRESETS[presetKey];
    return {
      ...base,
      edges: [...base.edges, ...extraEdges],
    };
  }, [presetKey, extraEdges]);

  const adjList = useMemo(
    () => buildAdjacency(activeGraph.nodes, activeGraph.edges, activeGraph.directed),
    [activeGraph]
  );

  const steps = useMemo(
    () => generateGraphSteps(algo, activeGraph, startNode),
    [algo, activeGraph, startNode]
  );

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || {
    nodes: activeGraph.nodes.map((n) => ({ ...n, state: "unvisited" })),
    edges: activeGraph.edges.map((e) => ({ ...e, directed: activeGraph.directed, state: "default" })),
  };

  function handlePresetChange(key) {
    setPresetKey(key);
    setExtraEdges([]);
    if (key === "dag") setAlgo("topo");
    else if (key === "oddCycle") setAlgo("bipartite");
  }

  function handleAddEdge(e) {
    e.preventDefault();
    if (customEdgeFrom === customEdgeTo) return;
    setExtraEdges((prev) => [...prev, { from: customEdgeFrom, to: customEdgeTo }]);
  }

  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { k: "bfs", label: "BFS (Shortest Path)" },
            { k: "dfs", label: "DFS (Discovery/Finish)" },
            { k: "topo", label: "Topological Sort (DFS)" },
            { k: "bipartite", label: "Bipartite Check (BFS)" },
          ].map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => setAlgo(item.k)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                algo === item.k
                  ? "border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-100"
                  : "border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.entries(GRAPH_PRESETS).map(([k, p]) => (
            <button
              key={k}
              type="button"
              onClick={() => handlePresetChange(k)}
              className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                presetKey === k
                  ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-700 bg-slate-900/60 text-slate-300"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Start Vertex:</label>
          <select
            value={startNode}
            onChange={(e) => setStartNode(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
          >
            {activeGraph.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleAddEdge} className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400">Add Edge:</span>
          <select
            value={customEdgeFrom}
            onChange={(e) => setCustomEdgeFrom(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
          >
            {activeGraph.nodes.map((n) => (
              <option key={n.id} value={n.id}>{n.id}</option>
            ))}
          </select>
          <span className="text-xs text-slate-400">-&gt;</span>
          <select
            value={customEdgeTo}
            onChange={(e) => setCustomEdgeTo(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
          >
            {activeGraph.nodes.map((n) => (
              <option key={n.id} value={n.id}>{n.id}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 text-xs font-semibold text-cyan-100"
          >
            + Edge
          </button>
        </form>
      </div>
    </div>
  );

  const stage = (
    <div className="space-y-3">
      <Graph3D nodes={step.nodes || []} edges={step.edges || []} />

      {step.topoOrder && algo === "topo" && (
        <div className="rounded-xl border border-fuchsia-400/30 bg-slate-950/80 p-3">
          <div className="text-[11px] font-semibold uppercase text-fuchsia-300">
            Topological Order (Reverse Finish Time)
          </div>
          <div className="mt-1 font-mono text-sm font-bold text-white">
            [{step.topoOrder.join(" -> ")}]
          </div>
        </div>
      )}

      {/* Synced Adjacency List & Adjacency Matrix */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="mb-1.5 text-xs font-semibold text-cyan-300">
            Adjacency List Representation
          </div>
          <div className="space-y-1 font-mono text-xs">
            {Object.entries(adjList).map(([u, nbrs]) => (
              <div key={u} className="text-slate-300">
                <span className="font-bold text-cyan-200">{u}</span> -&gt; [
                {nbrs.join(", ")}]
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="mb-1.5 text-xs font-semibold text-emerald-300">
            Adjacency Matrix Representation
          </div>
          <table className="w-full text-center font-mono text-[11px]">
            <thead>
              <tr>
                <th className="p-0.5 text-slate-500"></th>
                {activeGraph.nodes.map((n) => (
                  <th key={n.id} className="p-0.5 text-cyan-300">
                    {n.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeGraph.nodes.map((r) => (
                <tr key={r.id}>
                  <td className="p-0.5 font-bold text-cyan-300">{r.id}</td>
                  {activeGraph.nodes.map((c) => {
                    const has = (adjList[r.id] || []).includes(c.id);
                    return (
                      <td
                        key={c.id}
                        className={`p-0.5 ${has ? "font-bold text-emerald-300" : "text-slate-600"}`}
                      >
                        {has ? 1 : 0}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <ModuleLayout
      title="Graphs, BFS, DFS & Topological Sort 3D"
      subtitle="Adjacency Matrix/List synced with 3D traversals, shortest unweighted paths, and bipartite 2-coloring."
      badge="Extended Module 8"
      controls={controls}
      stage={stage}
      player={player}
      pseudocodeTitle={algo.toUpperCase()}
      pseudocodeLines={GRAPH_PSEUDOCODE[algo]}
      complexity={{
        best: "O(V + E)",
        average: "O(V + E)",
        worst: "O(V + E)",
        space: "O(V) / O(V²)",
      }}
    />
  );
}
