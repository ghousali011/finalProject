// Simple step generators for Order Statistics (k-Select):
// 1. Randomized QuickSelect O(n) expected
// 2. Median of Medians (Deterministic O(n) worst-case)

export const SELECT_INFO = {
  quickselect: {
    name: "Randomized QuickSelect",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n²)", space: "O(log n)" },
    pseudocode: [
      "function quickSelect(arr, low, high, k):",
      "  pick pivot; p = partition(arr, low, high)",
      "  if p == k - 1: return arr[p]",
      "  if p > k - 1: return quickSelect(arr, low, p - 1, k)",
      "  return quickSelect(arr, p + 1, high, k)",
    ],
  },
  medianOfMedians: {
    name: "Median of Medians (Groups of 5)",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(n)" },
    pseudocode: [
      "divide array into groups of 5 elements",
      "find median of each group",
      "pivot = median of those group medians",
      "partition around pivot and recurse on matching half",
    ],
  },
};

export function generateSelectSteps(mode, inputArray, k) {
  const arr = [...inputArray];
  const n = arr.length;
  const targetIdx = Math.max(0, Math.min(n - 1, k - 1));
  const steps = [];
  const discarded = new Set();
  let comparisons = 0;

  if (mode === "medianOfMedians") {
    // Visualizes dividing into groups of 5, finding group medians, picking median of medians, then partitioning
    const groups = [];
    const medians = [];
    for (let i = 0; i < n; i += 5) {
      const grp = arr.slice(i, i + 5);
      const sortedGrp = [...grp].sort((a, b) => a - b);
      const med = sortedGrp[Math.floor(sortedGrp.length / 2)];
      groups.push(grp);
      medians.push(med);
    }

    steps.push({
      array: [...arr],
      comparing: [],
      groups,
      medians,
      pivot: -1,
      discarded: [],
      line: 0,
      message: `Split ${n} items into ${groups.length} group(s) of <= 5 elements.`,
      stats: { Comparisons: 0, "Target Rank k": k },
    });

    const sortedMedians = [...medians].sort((a, b) => a - b);
    const mom = sortedMedians[Math.floor(sortedMedians.length / 2)];
    const momIdx = arr.indexOf(mom);

    steps.push({
      array: [...arr],
      comparing: [],
      groups,
      medians,
      pivot: momIdx,
      discarded: [],
      line: 2,
      message: `Group medians = [${medians.join(", ")}] -> Median-of-Medians pivot = ${mom}`,
      stats: { Comparisons: comparisons, "Target Rank k": k },
    });
  }

  function partition(low, high, forcePivotIdx = -1) {
    const pChoice = forcePivotIdx >= low && forcePivotIdx <= high ? forcePivotIdx : high;
    if (pChoice !== high) {
      [arr[pChoice], arr[high]] = [arr[high], arr[pChoice]];
    }
    const pivotVal = arr[high];
    let i = low - 1;
    steps.push({
      array: [...arr],
      pivot: high,
      discarded: [...discarded],
      pointers: { low, high },
      line: mode === "medianOfMedians" ? 3 : 1,
      message: `Partition [${low}..${high}] around pivot ${pivotVal}`,
      stats: { Comparisons: comparisons, "Target Rank k": k },
    });

    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, high],
        pivot: high,
        discarded: [...discarded],
        line: 1,
        message: `Compare arr[${j}] (${arr[j]}) with pivot ${pivotVal}`,
        stats: { Comparisons: comparisons, "Target Rank k": k },
      });
      if (arr[j] <= pivotVal) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    return i + 1;
  }

  function select(low, high) {
    if (low === high) {
      steps.push({
        array: [...arr],
        sorted: [low],
        discarded: [...discarded],
        pointers: { kth: low },
        line: 2,
        message: `Found ${k}-th smallest element: ${arr[low]} at index ${low}!`,
        stats: { Comparisons: comparisons, "Target Rank k": k },
      });
      return;
    }

    const p = partition(low, high);
    if (p === targetIdx) {
      steps.push({
        array: [...arr],
        sorted: [p],
        discarded: [...discarded],
        pointers: { kth: p },
        line: 2,
        message: `Pivot index ${p} equals k-1 (${targetIdx}) -> ${k}-th smallest is ${arr[p]}!`,
        stats: { Comparisons: comparisons, "Target Rank k": k },
      });
      return;
    }
    if (p > targetIdx) {
      for (let idx = p; idx <= high; idx++) discarded.add(idx);
      steps.push({
        array: [...arr],
        discarded: [...discarded],
        pointers: { low, high: p - 1 },
        line: 3,
        message: `p=${p} > ${targetIdx} -> discard right side, recurse left [${low}..${p - 1}]`,
        stats: { Comparisons: comparisons, "Target Rank k": k },
      });
      select(low, p - 1);
    } else {
      for (let idx = low; idx <= p; idx++) discarded.add(idx);
      steps.push({
        array: [...arr],
        discarded: [...discarded],
        pointers: { low: p + 1, high },
        line: 3,
        message: `p=${p} < ${targetIdx} -> discard left side, recurse right [${p + 1}..${high}]`,
        stats: { Comparisons: comparisons, "Target Rank k": k },
      });
      select(p + 1, high);
    }
  }

  select(0, n - 1);
  return steps;
}
