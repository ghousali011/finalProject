// Textbook-clear Graph Traversal step generators:
// BFS (Shortest Path), Bipartite Check (2-Coloring), DFS (Discovery/Finish + Edge Classification),
// and Topological Sort (DAG reverse finish order).

export const GRAPH_PRESETS = {
  general: {
    name: "General Graph (6 Nodes)",
    directed: false,
    nodes: [
      { id: "A", label: "A", x: -3.2, y: 1.8, z: 0.4 },
      { id: "B", label: "B", x: -0.2, y: 2.4, z: -0.6 },
      { id: "C", label: "C", x: 3.0, y: 1.6, z: 0.5 },
      { id: "D", label: "D", x: -2.8, y: -1.6, z: -0.5 },
      { id: "E", label: "E", x: 0.2, y: -2.0, z: 0.7 },
      { id: "F", label: "F", x: 3.2, y: -1.4, z: -0.4 },
    ],
    edges: [
      { from: "A", to: "B" },
      { from: "A", to: "D" },
      { from: "B", to: "C" },
      { from: "B", to: "E" },
      { from: "D", to: "E" },
      { from: "E", to: "F" },
      { from: "C", to: "F" },
    ],
  },
  dag: {
    name: "DAG (Topological Sort)",
    directed: true,
    nodes: [
      { id: "A", label: "A", x: -3.6, y: 1.6, z: 0 },
      { id: "B", label: "B", x: -3.6, y: -1.5, z: 0 },
      { id: "C", label: "C", x: -0.6, y: 2.0, z: 0.5 },
      { id: "D", label: "D", x: -0.6, y: -0.8, z: -0.5 },
      { id: "E", label: "E", x: 2.6, y: 1.2, z: 0 },
      { id: "F", label: "F", x: 2.6, y: -1.6, z: 0 },
    ],
    edges: [
      { from: "A", to: "C" },
      { from: "A", to: "D" },
      { from: "B", to: "D" },
      { from: "C", to: "E" },
      { from: "D", to: "E" },
      { from: "D", to: "F" },
      { from: "E", to: "F" },
    ],
  },
  oddCycle: {
    name: "Non-Bipartite (Odd Cycle)",
    directed: false,
    nodes: [
      { id: "A", label: "A", x: 0, y: 2.4, z: 0 },
      { id: "B", label: "B", x: 2.8, y: 0.4, z: 0.4 },
      { id: "C", label: "C", x: 1.8, y: -2.2, z: -0.4 },
      { id: "D", label: "D", x: -1.8, y: -2.2, z: 0.4 },
      { id: "E", label: "E", x: -2.8, y: 0.4, z: -0.4 },
    ],
    edges: [
      { from: "A", to: "B" },
      { from: "B", to: "C" },
      { from: "C", to: "D" },
      { from: "D", to: "E" },
      { from: "E", to: "A" },
    ],
  },
};

export const GRAPH_PSEUDOCODE = {
  bfs: [
    "queue = [start]; dist[start] = 0; visited.add(start)",
    "while queue is not empty:",
    "  u = queue.dequeue(); if u == target: return path",
    "  for each neighbor v of u:",
    "    if v not visited: visited.add(v); dist[v] = dist[u] + 1; queue.enqueue(v)",
  ],
  dfs: [
    "function DFS(u):",
    "  time++; d[u] = time; if u == target: return path",
    "  for each neighbor v of u:",
    "    if v unvisited: mark tree-edge; DFS(v)",
    "  time++; f[u] = time; state[u] = VISITED",
  ],
  topo: [
    "run DFS on every unvisited vertex in DAG",
    "when DFS(u) finishes, prepend u to topological order",
    "// Reverse order of finishing times f[u] is a valid Topological Sort",
  ],
  bipartite: [
    "color[start] = PINK (Level 0); queue = [start]",
    "while queue not empty: u = queue.dequeue()",
    "  for neighbor v of u:",
    "    if v uncolored: color[v] = opposite(color[u]); queue.enqueue(v)",
    "    else if color[v] == color[u]: NOT BIPARTITE!",
  ],
};

export function buildAdjacency(nodes, edges, directed) {
  const adj = {};
  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => {
    if (adj[e.from]) adj[e.from].push(e.to);
    if (!directed && adj[e.to]) adj[e.to].push(e.from);
  });
  return adj;
}

export function generateGraphSteps(algo, graph, startId = graph.nodes[0].id, endId = "") {
  const { nodes, edges, directed } = graph;
  const adj = buildAdjacency(nodes, edges, directed && algo !== "bipartite");
  const parent = new Map();
  const steps = [];

  function snapshot(nodeStates, subLabels, edgeStates, extra = {}) {
    return {
      nodes: nodes.map((n) => ({
        ...n,
        state: nodeStates[n.id] || "unvisited",
        subLabel: subLabels[n.id] || "",
      })),
      edges: edges.map((e) => {
        const key = `${e.from}->${e.to}`;
        const revKey = `${e.to}->${e.from}`;
        return {
          ...e,
          directed,
          state: edgeStates[key] || (!directed ? edgeStates[revKey] : null) || "default",
        };
      }),
      line: 0,
      message: "",
      stats: { Nodes: nodes.length, Edges: edges.length },
      ...extra,
    };
  }

  function result(states, labels, edgeStates, found) {
    const path = [];
    if (found) {
      for (let id = endId; id; id = parent.get(id)) {
        path.unshift(id);
        states[id] = "visited";
        if (parent.has(id)) edgeStates[`${parent.get(id)}->${id}`] = "active";
      }
    }
    const description = algo === "bfs" ? "Shortest path" : "DFS path";
    return snapshot(states, labels, edgeStates, {
      line: algo === "bfs" ? 2 : 1,
      message: found
        ? `${description}: ${path.join(" → ")} (${path.length - 1} ${path.length === 2 ? "edge" : "edges"})`
        : `No path from ${startId} to ${endId}.`,
      stats: { ...steps.at(-1).stats, Distance: found ? path.length - 1 : "Unreachable" },
    });
  }

  if (algo === "bfs") {
    const nodeStates = { [startId]: "frontier" };
    const dist = { [startId]: "d=0" };
    const edgeStates = {};
    const queue = [startId];
    const visited = new Set([startId]);

    steps.push(
      snapshot(nodeStates, dist, edgeStates, {
        frontier: [...queue],
        line: 0,
        message: `Initialize BFS at ${startId} with dist[${startId}] = 0`,
        stats: { Visited: 1, "Queue Size": 1 },
      })
    );

    while (queue.length > 0) {
      const u = queue.shift();
      nodeStates[u] = "visited";
      if (u === endId) {
        steps.push(result(nodeStates, dist, edgeStates, true));
        return steps;
      }
      steps.push(
        snapshot(nodeStates, dist, edgeStates, {
          frontier: [...queue],
          line: 2,
          message: `Dequeue ${u} and explore neighbors: [${(adj[u] || []).join(", ")}]`,
          stats: { Visited: visited.size, "Queue Size": queue.length },
        })
      );

      for (const v of adj[u] || []) {
        if (!visited.has(v)) {
          visited.add(v);
          parent.set(v, u);
          const dVal = Number(dist[u].replace("d=", "")) + 1;
          dist[v] = `d=${dVal}`;
          nodeStates[v] = "frontier";
          edgeStates[`${u}->${v}`] = "tree";
          queue.push(v);
          steps.push(
            snapshot(nodeStates, dist, edgeStates, {
              frontier: [...queue],
              line: 4,
              message: `Discover ${v} from ${u} -> dist[${v}] = ${dVal}`,
              stats: { Visited: visited.size, "Queue Size": queue.length },
            })
          );
        }
      }
    }
    if (endId) {
      steps.push(result(nodeStates, dist, edgeStates, false));
      return steps;
    }
    steps.push(
      snapshot(nodeStates, dist, edgeStates, {
        frontier: [],
        line: 4,
        message: `BFS complete! Shortest unweighted distances from ${startId} computed.`,
        stats: { Visited: visited.size, "Queue Size": 0 },
      })
    );
  } else if (algo === "dfs" || algo === "topo") {
    const nodeStates = {};
    const times = {};
    const edgeStates = {};
    let timer = 0;
    const topoOrder = [];
    const visited = new Set();

    function dfs(u) {
      visited.add(u);
      timer += 1;
      const d = timer;
      nodeStates[u] = "frontier";
      times[u] = `${d}/?`;
      steps.push(
        snapshot(nodeStates, times, edgeStates, {
          topoOrder: [...topoOrder],
          line: algo === "topo" ? 0 : 1,
          message: `Enter ${u} (discovery time d = ${d})`,
          stats: { Visited: visited.size, Time: timer },
        })
      );

      if (algo === "dfs" && u === endId) {
        steps.push(result(nodeStates, times, edgeStates, true));
        return true;
      }

      for (const v of adj[u] || []) {
        if (!visited.has(v)) {
          edgeStates[`${u}->${v}`] = "tree";
          steps.push(
            snapshot(nodeStates, times, edgeStates, {
              topoOrder: [...topoOrder],
              line: algo === "topo" ? 0 : 3,
              message: `Follow tree edge ${u} -> ${v}`,
              stats: { Visited: visited.size, Time: timer },
            })
          );
          parent.set(v, u);
          if (dfs(v)) return true;
        } else if (nodeStates[v] === "frontier" && (directed || parent.get(u) !== v)) {
          edgeStates[`${u}->${v}`] = "back";
          if (algo === "topo") {
            steps.push(snapshot(nodeStates, times, edgeStates, {
              line: 0, message: `Cycle detected at ${u} → ${v}. No topological order exists.`,
              cycle: true,
            }));
            return true;
          }
          steps.push(
            snapshot(nodeStates, times, edgeStates, {
              topoOrder: [...topoOrder],
              line: algo === "topo" ? 0 : 3,
              message: `Back edge ${u} -> ${v} detected (cycle indicator)!`,
              stats: { Visited: visited.size, Time: timer },
            })
          );
        }
      }

      timer += 1;
      nodeStates[u] = "visited";
      times[u] = `${d}/${timer}`;
      topoOrder.unshift(u);
      steps.push(
        snapshot(nodeStates, times, edgeStates, {
          topoOrder: [...topoOrder],
          line: algo === "topo" ? 1 : 4,
          message: `Finish ${u} (f = ${timer})${algo === "topo" ? ` -> prepend to Topo Sort: [${topoOrder.join(", ")}]` : ""}`,
          stats: { Visited: visited.size, Time: timer },
        })
      );
    }

    const ids = nodes.map(n => n.id);
    // Reverse finish order puts a sink visited first last, and a source visited last first.
    const order = algo === "topo"
      ? [endId, ...ids.filter(id => id !== startId && id !== endId), startId].filter(Boolean)
      : endId ? [startId] : [startId, ...ids];
    for (const id of order) {
      if (!visited.has(id) && dfs(id)) return steps;
    }
    if (algo === "dfs" && endId) {
      steps.push(result(nodeStates, times, edgeStates, false));
      return steps;
    }

    steps.push(
      snapshot(nodeStates, times, edgeStates, {
        topoOrder: [...topoOrder],
        line: algo === "topo" ? 2 : 4,
        message:
          algo === "topo"
            ? `Topological Sort complete: [${topoOrder.join(" -> ")}]`
            : `DFS complete! Discovery/Finish times recorded on all vertices.`,
        stats: { Visited: visited.size, Time: timer },
      })
    );
  } else if (algo === "bipartite") {
    const colorMap = { [startId]: "colorA" };
    const subLabels = { [startId]: "Set A" };
    const edgeStates = {};
    const queue = [startId];
    let isBipartite = true;

    steps.push(
      snapshot(colorMap, subLabels, edgeStates, {
        frontier: [...queue],
        line: 0,
        message: `Color ${startId} as Set A (Pink) and push to queue.`,
        stats: { Colored: 1, Bipartite: "Checking" },
      })
    );

    for (const id of [startId, ...nodes.map(n => n.id)]) {
      if (!isBipartite) break;
      if (!queue.length && !colorMap[id]) {
        colorMap[id] = "colorA";
        subLabels[id] = "Set A";
        queue.push(id);
      }
      while (queue.length > 0 && isBipartite) {
        const u = queue.shift();
        for (const v of adj[u] || []) {
          if (!colorMap[v]) {
            const nextColor = colorMap[u] === "colorA" ? "colorB" : "colorA";
            colorMap[v] = nextColor;
            subLabels[v] = nextColor === "colorA" ? "Set A" : "Set B";
            edgeStates[`${u}->${v}`] = "tree";
            queue.push(v);
            steps.push(
              snapshot(colorMap, subLabels, edgeStates, {
                frontier: [...queue],
                line: 3,
                message: `Color ${v} as ${subLabels[v]} (opposite of ${u})`,
                stats: { Colored: Object.keys(colorMap).length, Bipartite: "Valid so far" },
              })
            );
          } else if (colorMap[v] === colorMap[u]) {
            isBipartite = false;
            colorMap[v] = "conflict";
            edgeStates[`${u}->${v}`] = "rejected";
            steps.push(
              snapshot(colorMap, subLabels, edgeStates, {
                frontier: [],
                line: 4,
                message: `CONFLICT on edge ${u}—${v}: both have ${subLabels[u]}! Graph is NOT Bipartite.`,
                stats: { Colored: Object.keys(colorMap).length, Bipartite: "NO" },
              })
            );
            break;
          }
        }
      }
    }

    if (isBipartite) {
      steps.push(
        snapshot(colorMap, subLabels, edgeStates, {
          frontier: [],
          line: 3,
          message: `Bipartite check passed! All edges connect Set A and Set B cleanly.`,
          stats: { Colored: Object.keys(colorMap).length, Bipartite: "YES" },
        })
      );
    }
  }

  return steps;
}
