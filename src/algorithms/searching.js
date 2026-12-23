// Simple step generators for Linear Search and Binary Search.

export const SEARCH_INFO = {
  linear: {
    name: "Linear Search",
    complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
    pseudocode: [
      "for i = 0 to n - 1:",
      "  if arr[i] == target:",
      "    return i  // Found",
      "return -1   // Not Found",
    ],
  },
  binary: {
    name: "Binary Search (Requires Sorted Array)",
    complexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" },
    pseudocode: [
      "low = 0; high = n - 1",
      "while low <= high:",
      "  mid = floor((low + high) / 2)",
      "  if arr[mid] == target: return mid",
      "  else if arr[mid] < target: low = mid + 1",
      "  else: high = mid - 1",
      "return -1",
    ],
  },
};

export function generateSearchSteps(algoKey, inputArray, target) {
  const steps = [];
  let comparisons = 0;

  if (algoKey === "linear") {
    const arr = [...inputArray];
    for (let i = 0; i < arr.length; i++) {
      comparisons++;
      steps.push({
        array: arr,
        comparing: [i],
        sorted: [],
        discarded: Array.from({ length: i }, (_, k) => k),
        pointers: { i },
        line: 1,
        message: `Check index ${i}: arr[${i}] = ${arr[i]} vs target ${target}`,
        stats: { Comparisons: comparisons, "Found Index": "-" },
      });
      if (arr[i] === target) {
        steps.push({
          array: arr,
          comparing: [],
          sorted: [i],
          discarded: Array.from({ length: i }, (_, k) => k),
          pointers: { found: i },
          line: 2,
          message: `Found ${target} at index ${i}!`,
          stats: { Comparisons: comparisons, "Found Index": i },
        });
        return steps;
      }
    }
    steps.push({
      array: arr,
      comparing: [],
      sorted: [],
      discarded: Array.from({ length: arr.length }, (_, k) => k),
      pointers: {},
      line: 3,
      message: `Target ${target} not found in array.`,
      stats: { Comparisons: comparisons, "Found Index": -1 },
    });
    return steps;
  }

  // Binary Search (sort copy automatically so binary search invariant holds)
  const arr = [...inputArray].sort((a, b) => a - b);
  let low = 0;
  let high = arr.length - 1;
  const discarded = new Set();

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;
    steps.push({
      array: arr,
      comparing: [mid],
      sorted: [],
      discarded: [...discarded],
      pointers: { low, mid, high },
      line: 2,
      message: `low=${low}, high=${high} -> mid=${mid} (arr[mid]=${arr[mid]})`,
      stats: { Comparisons: comparisons, "Found Index": "-" },
    });

    if (arr[mid] === target) {
      steps.push({
        array: arr,
        comparing: [],
        sorted: [mid],
        discarded: [...discarded],
        pointers: { found: mid },
        line: 3,
        message: `Target ${target} found at index ${mid}!`,
        stats: { Comparisons: comparisons, "Found Index": mid },
      });
      return steps;
    } else if (arr[mid] < target) {
      for (let k = low; k <= mid; k++) discarded.add(k);
      low = mid + 1;
      steps.push({
        array: arr,
        comparing: [],
        sorted: [],
        discarded: [...discarded],
        pointers: { low, high },
        line: 4,
        message: `${arr[mid]} < ${target} -> discard left half, set low = ${low}`,
        stats: { Comparisons: comparisons, "Found Index": "-" },
      });
    } else {
      for (let k = mid; k <= high; k++) discarded.add(k);
      high = mid - 1;
      steps.push({
        array: arr,
        comparing: [],
        sorted: [],
        discarded: [...discarded],
        pointers: { low, high },
        line: 5,
        message: `${arr[mid]} > ${target} -> discard right half, set high = ${high}`,
        stats: { Comparisons: comparisons, "Found Index": "-" },
      });
    }
  }

  steps.push({
    array: arr,
    comparing: [],
    sorted: [],
    discarded: Array.from({ length: arr.length }, (_, k) => k),
    pointers: {},
    line: 6,
    message: `low > high -> ${target} not found.`,
    stats: { Comparisons: comparisons, "Found Index": -1 },
  });
  return steps;
}
