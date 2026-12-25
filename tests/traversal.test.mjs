import test from "node:test";
import assert from "node:assert/strict";
import { parseGraph } from "../src/algorithms/graphInput.js";
import { generateGraphSteps } from "../src/algorithms/graphs.js";

const graph = parseGraph("A B C D E", "A B; B C; A C; C D", { weighted: false, directed: true });
const last = (algo, start, end) => generateGraphSteps(algo, graph, start, end).at(-1);

test("targeted traversal follows parents and respects direction", () => {
  assert.match(last("bfs", "A", "D").message, /A → C → D/);
  assert.match(last("dfs", "A", "D").message, /A → B → C → D/);
  for (const algo of ["bfs", "dfs"]) {
    assert.equal(last(algo, "A", "A").stats.Distance, 0);
    assert.match(last(algo, "D", "A").message, /No path/);
    assert.match(last(algo, "A", "E").message, /No path/);
  }
});

test("topological order honors chosen endpoints and includes isolated vertices", () => {
  assert.deepEqual(last("topo", "A", "D").topoOrder, ["A", "E", "B", "C", "D"]);
  assert.deepEqual(last("topo", "E", "D").topoOrder, ["E", "A", "B", "C", "D"]);
});

test("a disconnected cycle prevents topological sorting and two-coloring", () => {
  const cyclic = parseGraph("A B C D", "B C; C D; D B", { weighted: false, directed: true });
  assert.ok(generateGraphSteps("topo", cyclic, "A").at(-1).cycle);
  assert.equal(generateGraphSteps("bipartite", cyclic, "A").at(-1).stats.Bipartite, "NO");
});

test("reject invalid edges and distinguish undirected parent edges from cycles", () => {
  const options = { weighted: false };
  for (const edges of ["A Z", "A A", "A B; B A", "A B 5"]) {
    assert.throws(() => parseGraph("A B", edges, options));
  }
  const tree = parseGraph("A B", "A B", options);
  assert.ok(generateGraphSteps("dfs", tree, "B").every(step => step.edges[0].state !== "back"));
});
