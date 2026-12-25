"use client";

import { useState, useMemo } from "react";
import ModuleLayout from "@/components/hud/ModuleLayout";
import GraphEditor from "@/components/GraphEditor";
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
  const [endNode, setEndNode] = useState("");
  const [graph, setGraph] = useState(GRAPH_PRESETS.general);
  const topo = algo === "topo";
  const activeGraph = useMemo(() => ({
    ...graph,
    directed: topo || (algo !== "bipartite" && graph.directed),
  }), [graph, algo, topo]);

  const { nodes, edges } = activeGraph;
  const starts = topo ? nodes.filter(n => !edges.some(e => e.to === n.id)) : nodes;
  const start = starts.some(n => n.id === startNode) ? startNode : starts[0]?.id || "";
  const ends = topo ? nodes.filter(n => n.id !== start && !edges.some(e => e.from === n.id)) : nodes;
  const end = algo !== "bipartite" && ends.some(n => n.id === endNode) ? endNode : "";

  const adjList = useMemo(
    () => buildAdjacency(activeGraph.nodes, activeGraph.edges, activeGraph.directed),
    [activeGraph]
  );

  const steps = useMemo(
    () => generateGraphSteps(algo, activeGraph, start, end),
    [algo, activeGraph, start, end]
  );

  const player = useVisualizerPlayer(steps);
  const step = player.currentStep || {
    nodes: activeGraph.nodes.map((n) => ({ ...n, state: "unvisited" })),
    edges: activeGraph.edges.map((e) => ({ ...e, directed: activeGraph.directed, state: "default" })),
  };

  function applyGraph(next, key = "custom") {
    setPresetKey(key);
    setGraph(next);
    setStartNode(next.nodes[0].id);
    setEndNode("");
  }

  function changePreset(key) {
    applyGraph(GRAPH_PRESETS[key], key);
    setAlgo(key === "dag" ? "topo" : key === "oddCycle" ? "bipartite" : "bfs");
  }

  const controls = (
    <div className="picker-row">
      <label>Algorithm
        <select value={algo} onChange={event => {
          setAlgo(event.target.value);
          setEndNode("");
        }}>
          <option value="bfs">BFS (Shortest Path)</option>
          <option value="dfs">DFS (Discovery/Finish)</option>
          <option value="topo">Topological Sort (DFS)</option>
          <option value="bipartite">Bipartite Check (BFS)</option>
        </select>
      </label>
      <label>Graph
        <select value={presetKey} onChange={e => changePreset(e.target.value)}>
          <option value="custom" disabled>Custom graph</option>
          {Object.entries(GRAPH_PRESETS).map(([key, preset]) =>
            <option key={key} value={key}>{preset.name}</option>
          )}
        </select>
      </label>
      <label>Start vertex
        <select value={start} disabled={!starts.length} onChange={e => setStartNode(e.target.value)}>
          {!starts.length && <option value="">No source</option>}
          {starts.map(n => <option key={n.id}>{n.id}</option>)}
        </select>
      </label>
      {algo !== "bipartite" && (
        <label>End vertex
          <select value={end} onChange={e => setEndNode(e.target.value)}>
            <option value="">{topo ? "Automatic" : "Full traversal"}</option>
            {ends.map(n => <option key={n.id}>{n.id}</option>)}
          </select>
        </label>
      )}
      <GraphEditor key={algo} graph={topo ? activeGraph : graph} requireDirected={topo}
        example={topo ? GRAPH_PRESETS.dag : GRAPH_PRESETS.general}
        onApply={next => applyGraph(next, next.name ? (topo ? "dag" : "general") : "custom")} />
    </div>
  );

  const stage = (
    <div className="space-y-3">
      <Graph3D nodes={step.nodes || []} edges={step.edges || []} />

      {topo && steps.at(-1)?.cycle && (
        <p role="alert" className="text-sm text-rose-300">{steps.at(-1).message}</p>
      )}
      {step.topoOrder && topo && !steps.at(-1)?.cycle && (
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
      <div className="grid max-h-44 grid-cols-1 gap-3 overflow-auto md:grid-cols-2">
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
      subtitle={topo ? "Edges run from first to second. Choose a source to appear first and a sink to appear last."
        : algo === "bipartite" ? "Check every component using undirected edges."
        : "Select an end vertex to trace a path, or leave Full traversal selected."}
      badge={activeGraph.directed ? "Directed" : "Undirected"}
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
