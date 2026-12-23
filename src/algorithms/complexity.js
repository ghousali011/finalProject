// Step generator for MergeSort Recursion Tree + Call Stack + Big-O Curve calculation.

export const COMPLEXITY_PSEUDOCODE = [
  "function mergeSort(A, l, r):",
  "  if l >= r: return  // Base Case T(1)",
  "  mid = floor((l + r) / 2)",
  "  mergeSort(A, l, mid)     // T(n/2)",
  "  mergeSort(A, mid + 1, r) // T(n/2)",
  "  merge(A, l, mid, r)      // + O(n)",
];

export function generateRecursionTreeSteps(inputArray) {
  const steps = [];
  const treeNodes = new Map();
  const treeEdges = [];
  const callStack = [];
  let nodeIdCounter = 0;

  function makeLayout() {
    const nodes = [];
    const edges = [];
    for (const n of treeNodes.values()) {
      nodes.push({ ...n });
    }
    for (const e of treeEdges) {
      edges.push({ ...e });
    }
    return { nodes, edges };
  }

  function build(arr, l, r, depth, x, spread, parentId = null) {
    nodeIdCounter += 1;
    const id = `rec_${nodeIdCounter}`;
    const label = `[${arr.slice(l, r + 1).join(",")}]`;
    const y = 2.8 - depth * 1.45;

    treeNodes.set(id, {
      id,
      label,
      x,
      y,
      z: 0,
      colorType: "active",
    });
    if (parentId) {
      treeEdges.push({ fromId: parentId, toId: id, active: true });
    }

    callStack.push(`mergeSort(${l}, ${r})  size=${r - l + 1}`);
    steps.push({
      ...makeLayout(),
      callStack: [...callStack],
      line: l >= r ? 1 : 0,
      message:
        l >= r
          ? `Base case reached for [${arr[l]}]`
          : `Divide subarray [${l}..${r}] -> T(${r - l + 1})`,
      stats: { "Stack Depth": callStack.length, "Tree Nodes": treeNodes.size },
    });

    if (l >= r) {
      treeNodes.get(id).colorType = "found";
      callStack.pop();
      return [arr[l]];
    }

    const mid = Math.floor((l + r) / 2);
    const leftSorted = build(arr, l, mid, depth + 1, x - spread, spread * 0.54, id);
    const rightSorted = build(arr, mid + 1, r, depth + 1, x + spread, spread * 0.54, id);

    // Merge back
    const merged = [...leftSorted, ...rightSorted].sort((a, b) => a - b);
    treeNodes.get(id).label = `[${merged.join(",")}]`;
    treeNodes.get(id).colorType = "found";

    steps.push({
      ...makeLayout(),
      callStack: [...callStack],
      line: 5,
      message: `Merge [${leftSorted.join(",")}] + [${rightSorted.join(",")}] -> [${merged.join(",")}]`,
      stats: { "Stack Depth": callStack.length, "Tree Nodes": treeNodes.size },
    });

    callStack.pop();
    return merged;
  }

  build(inputArray, 0, inputArray.length - 1, 0, 0, 3.8, null);
  return steps;
}

export function getGrowthData(nMax = 64) {
  const points = [];
  for (let n = 2; n <= nMax; n += Math.max(2, Math.floor(nMax / 12))) {
    points.push({
      n,
      o1: 1,
      ologn: Number(Math.log2(n).toFixed(2)),
      on: n,
      onlogn: Number((n * Math.log2(n)).toFixed(2)),
      on2: n * n,
    });
  }
  return points;
}
