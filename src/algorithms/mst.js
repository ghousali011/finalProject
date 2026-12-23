// Textbook-clear Minimum Spanning Tree (MST) step generators:
// 1. Prim's Algorithm (Cut + Minimum Key Edge)
// 2. Kruskal's Algorithm (Sorted Edges + Disjoint-Set Union-Find)

export const MST_GRAPH_DEFAULT = {
  nodes: [
    { id: "A", label: "A", x: -3.4, y: 1.8, z: 0.3 },
    { id: "B", label: "B", x: -0.2, y: 2.5, z: -0.5 },
    { id: "C", label: "C", x: 3.3, y: 1.6, z: 0.4 },
    { id: "D", label: "D", x: -3.0, y: -1.6, z: -0.4 },
    { id: "E", label: "E", x: 0.2, y: -2.0, z: 0.5 },
    { id: "F", label: "F", x: 3.2, y: -1.5, z: -0.3 },
  ],
  edges: [
    { from: "A", to: "B", weight: 4 },
    { from: "A", to: "D", weight: 2 },
    { from: "B", to: "C", weight: 6 },
    { from: "B", to: "D", weight: 1 },
    { from: "B", to: "E", weight: 5 },
    { from: "C", to: "E", weight: 3 },
    { from: "C", to: "F", weight: 2 },
    { from: "D", to: "E", weight: 7 },
    { from: "E", to: "F", weight: 4 },
  ],
};

export const MST_PSEUDOCODE = {
  prim: [
    "key[start] = 0; all other key[v] = INF; parent[v] = NULL",
    "while MST does not include all vertices:",
    "  pick unvisited vertex u with minimum key[u]",
    "  add u (and edge parent[u]-u) to MST",
    "  for neighbor v of u: if w(u,v) < key[v]: key[v] = w(u,v); parent[v] = u",
  ],
  kruskal: [
    "makeSet(v) for every vertex v  // Disjoint-Set Union-Find",
    "sort all edges E in ascending order of weight",
    "for each edge (u, v, w) in sorted E:",
    "  if find(u) != find(v):  // No cycle",
    "    MST.add(u, v); union(u, v)",
    "  else: reject edge (forms cycle)",
  ],
};

export function generatePrimSteps(graph = MST_GRAPH_DEFAULT, startId = "A") {
  const { nodes, edges } = graph;
  const steps = [];
  const inMst = new Set();
  const keys = {};
  const parent = {};
  nodes.forEach((n) => {
    keys[n.id] = Infinity;
    parent[n.id] = null;
  });
  keys[startId] = 0;

  const mstEdges = new Set();
  let totalWeight = 0;

  function makeStep(activeEdgeKey, msg, line) {
    const nodeOut = nodes.map((n) => ({
      ...n,
      state: inMst.has(n.id) ? "mst" : keys[n.id] < Infinity ? "frontier" : "unvisited",
      subLabel: keys[n.id] === Infinity ? "∞" : `k=${keys[n.id]}`,
    }));
    const edgeOut = edges.map((e) => {
      const k1 = `${e.from}-${e.to}`;
      const k2 = `${e.to}-${e.from}`;
      const st =
        mstEdges.has(k1) || mstEdges.has(k2)
          ? "mst"
          : activeEdgeKey === k1 || activeEdgeKey === k2
          ? "active"
          : "default";
      return { ...e, directed: false, state: st };
    });
    return {
      nodes: nodeOut,
      edges: edgeOut,
      keyTable: nodes.map((n) => ({
        id: n.id,
        key: keys[n.id] === Infinity ? "∞" : keys[n.id],
        parent: parent[n.id] || "-",
        inMst: inMst.has(n.id),
      })),
      line,
      message: msg,
      stats: { "MST Edges": mstEdges.size, "Total Weight": totalWeight },
    };
  }

  steps.push(makeStep("", `Initialize Prim's at vertex ${startId} with key[${startId}] = 0.`, 0));

  for (let step = 0; step < nodes.length; step++) {
    // Pick min-key vertex not in MST
    let u = null;
    for (const n of nodes) {
      if (!inMst.has(n.id) && (u === null || keys[n.id] < keys[u])) {
        u = n.id;
      }
    }
    if (u === null || keys[u] === Infinity) break;

    inMst.add(u);
    if (parent[u]) {
      mstEdges.add(`${parent[u]}-${u}`);
      totalWeight += keys[u];
      steps.push(
        makeStep(`${parent[u]}-${u}`, `Add edge ${parent[u]}—${u} (weight ${keys[u]}) to MST.`, 3)
      );
    } else {
      steps.push(makeStep("", `Start MST tree with root ${u}.`, 2));
    }

    // Relax neighbors
    for (const e of edges) {
      const v = e.from === u ? e.to : e.to === u ? e.from : null;
      if (v && !inMst.has(v) && e.weight < keys[v]) {
        keys[v] = e.weight;
        parent[v] = u;
        steps.push(
          makeStep(
            `${u}-${v}`,
            `Update neighbor ${v}: key[${v}] = ${e.weight}, parent = ${u}`,
            4
          )
        );
      }
    }
  }

  steps.push(makeStep("", `Prim's MST complete! Total weight = ${totalWeight}.`, 3));
  return steps;
}

export function generateKruskalSteps(graph = MST_GRAPH_DEFAULT) {
  const { nodes, edges } = graph;
  const steps = [];
  const parent = {};
  nodes.forEach((n) => (parent[n.id] = n.id));

  function find(x) {
    while (parent[x] !== x) x = parent[x];
    return x;
  }

  const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);
  const mstEdges = new Set();
  const rejectedEdges = new Set();
  const mstNodes = new Set();
  let totalWeight = 0;

  function makeStep(activeEdgeKey, msg, line) {
    return {
      nodes: nodes.map((n) => ({
        ...n,
        state: mstNodes.has(n.id) ? "mst" : "unvisited",
        subLabel: `root=${find(n.id)}`,
      })),
      edges: edges.map((e) => {
        const k = `${e.from}-${e.to}`;
        const st = mstEdges.has(k)
          ? "mst"
          : rejectedEdges.has(k)
          ? "rejected"
          : activeEdgeKey === k
          ? "active"
          : "default";
        return { ...e, directed: false, state: st };
      }),
      sortedEdges: sortedEdges.map((e) => {
        const k = `${e.from}-${e.to}`;
        return {
          ...e,
          status: mstEdges.has(k) ? "accepted" : rejectedEdges.has(k) ? "rejected" : "pending",
        };
      }),
      ufParents: { ...parent },
      line,
      message: msg,
      stats: { "MST Edges": mstEdges.size, "Total Weight": totalWeight },
    };
  }

  steps.push(
    makeStep("", "Make-Set for each vertex and sort all edges by weight ascending.", 1)
  );

  for (const e of sortedEdges) {
    const k = `${e.from}-${e.to}`;
    const ru = find(e.from);
    const rv = find(e.to);

    steps.push(
      makeStep(
        k,
        `Check cheapest edge ${e.from}—${e.to} (w=${e.weight}): find(${e.from})=${ru}, find(${e.to})=${rv}`,
        3
      )
    );

    if (ru !== rv) {
      parent[rv] = ru;
      mstEdges.add(k);
      mstNodes.add(e.from);
      mstNodes.add(e.to);
      totalWeight += e.weight;
      steps.push(
        makeStep(k, `Accepted ${e.from}—${e.to} (w=${e.weight}) -> Union(${ru}, ${rv})`, 4)
      );
    } else {
      rejectedEdges.add(k);
      steps.push(
        makeStep(k, `Rejected ${e.from}—${e.to} (w=${e.weight}) -> forms a cycle!`, 5)
      );
    }
  }

  steps.push(makeStep("", `Kruskal's MST complete! Total weight = ${totalWeight}.`, 4));
  return steps;
}
