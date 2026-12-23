// Simple, easy-to-read step generators for all 11 sorting algorithms studied in DSA & DSAL.
// Every function returns steps that include BOTH the main array AND all auxiliary arrays created.

export const SORT_INFO = {
  bubble: {
    name: "Bubble Sort",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      "for i = 0 to n - 2:",
      "  swapped = false",
      "  for j = 0 to n - i - 2:",
      "    if arr[j] > arr[j + 1]:",
      "      swap(arr[j], arr[j + 1]); swapped = true",
      "  if not swapped: break",
    ],
  },
  selection: {
    name: "Selection Sort",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      "for i = 0 to n - 2:",
      "  minIdx = i",
      "  for j = i + 1 to n - 1:",
      "    if arr[j] < arr[minIdx]: minIdx = j",
      "  swap(arr[i], arr[minIdx])",
    ],
  },
  insertion: {
    name: "Insertion Sort",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      "for i = 1 to n - 1:",
      "  key = arr[i]; j = i - 1",
      "  while j >= 0 and arr[j] > key:",
      "    arr[j + 1] = arr[j]; j = j - 1",
      "  arr[j + 1] = key",
    ],
  },
  merge: {
    name: "Merge Sort",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    pseudocode: [
      "function mergeSort(arr, left, right):",
      "  if left >= right: return",
      "  mid = floor((left + right) / 2)",
      "  mergeSort(arr, left, mid)",
      "  mergeSort(arr, mid + 1, right)",
      "  merge(arr, left, mid, right)  // uses temp L[] & R[]",
    ],
  },
  hybridMerge: {
    name: "Hybrid Merge Sort (Threshold = 4)",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    pseudocode: [
      "function hybridMergeSort(arr, left, right):",
      "  if right - left + 1 <= 4:",
      "    insertionSort(arr, left, right); return",
      "  mid = floor((left + right) / 2)",
      "  hybridMergeSort(arr, left, mid)",
      "  hybridMergeSort(arr, mid + 1, right); merge(L[], R[])",
    ],
  },
  quick: {
    name: "Quick Sort",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
    pseudocode: [
      "function quickSort(arr, low, high):",
      "  if low < high:",
      "    pivotIdx = partition(arr, low, high)",
      "    quickSort(arr, low, pivotIdx - 1)",
      "    quickSort(arr, pivotIdx + 1, high)",
    ],
  },
  heap: {
    name: "Heap Sort",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)" },
    pseudocode: [
      "buildMaxHeap(arr, n)",
      "for i = n - 1 down to 1:",
      "  swap(arr[0], arr[i])",
      "  heapify(arr, i, 0)",
    ],
  },
  shell: {
    name: "Shell Sort",
    complexity: { best: "O(n log n)", average: "O(n^1.3)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      "gap = floor(n / 2)",
      "while gap > 0:",
      "  for i = gap to n - 1:",
      "    temp = arr[i]; j = i",
      "    while j >= gap and arr[j - gap] > temp: shift",
      "  gap = floor(gap / 2)",
    ],
  },
  counting: {
    name: "Counting Sort (Linear Time)",
    complexity: { best: "O(n + k)", average: "O(n + k)", worst: "O(n + k)", space: "O(n + k)" },
    pseudocode: [
      "count = array of size (maxVal + 1) filled with 0",
      "for x in input: count[x]++",
      "for i = 1 to maxVal: count[i] += count[i - 1]",
      "for i = n - 1 down to 0:",
      "  output[count[input[i]] - 1] = input[i]; count[input[i]]--",
    ],
  },
  radix: {
    name: "Radix Sort (LSD Base 10)",
    complexity: { best: "O(d(n + k))", average: "O(d(n + k))", worst: "O(d(n + k))", space: "O(n + k)" },
    pseudocode: [
      "maxVal = max(arr)",
      "for exp = 1; floor(maxVal / exp) > 0; exp *= 10:",
      "  distribute arr items into 10 digit buckets (0..9)",
      "  collect buckets 0..9 into output[] and copy to arr[]",
    ],
  },
  bucket: {
    name: "Bucket Sort",
    complexity: { best: "O(n + k)", average: "O(n + k)", worst: "O(n²)", space: "O(n + k)" },
    pseudocode: [
      "create 5 empty buckets (0..4)",
      "for each x in arr: place x in bucket[index(x)]",
      "sort each non-empty bucket (Insertion Sort)",
      "concatenate all buckets into output[]",
    ],
  },
};

function allIndices(n) {
  return Array.from({ length: n }, (_, i) => i);
}

function makeStep(arr, extra = {}) {
  return {
    array: [...arr],
    mainTitle: "Main Array",
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: -1,
    pointers: {},
    auxData: null,
    line: 0,
    message: "",
    stats: { Comparisons: 0, "Swaps / Writes": 0 },
    ...extra,
  };
}

export function generateSortSteps(algoKey, inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  if (algoKey === "bubble") {
    const sorted = [];
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [j, j + 1],
            sorted: [...sorted],
            pointers: { j, "j+1": j + 1 },
            line: 3,
            message: `Compare arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]})`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          swapped = true;
          steps.push(
            makeStep(arr, {
              swapping: [j, j + 1],
              sorted: [...sorted],
              pointers: { j, "j+1": j + 1 },
              line: 4,
              message: `Swap ${arr[j + 1]} and ${arr[j]}`,
              stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
            })
          );
        }
      }
      sorted.push(n - 1 - i);
      if (!swapped) break;
    }
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 5,
        message: "Bubble Sort complete — array is sorted!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "selection") {
    const sorted = [];
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [minIdx, j],
            sorted: [...sorted],
            pointers: { i, min: minIdx, j },
            line: 3,
            message: `Compare current min arr[${minIdx}] (${arr[minIdx]}) with arr[${j}] (${arr[j]})`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps++;
        steps.push(
          makeStep(arr, {
            swapping: [i, minIdx],
            sorted: [...sorted],
            pointers: { i, min: minIdx },
            line: 4,
            message: `Place minimum ${arr[i]} at index ${i}`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
      }
      sorted.push(i);
    }
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 4,
        message: "Selection Sort complete!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "insertion") {
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      steps.push(
        makeStep(arr, {
          pivot: i,
          sorted: Array.from({ length: i }, (_, k) => k),
          pointers: { key: i },
          line: 1,
          message: `Pick key = ${key} at index ${i}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
      while (j >= 0) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [j, j + 1],
            sorted: Array.from({ length: i }, (_, k) => k),
            pointers: { j },
            line: 2,
            message: `Compare arr[${j}] (${arr[j]}) with key (${key})`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          swaps++;
          steps.push(
            makeStep(arr, {
              swapping: [j, j + 1],
              pointers: { j },
              line: 3,
              message: `Shift ${arr[j]} right to index ${j + 1}`,
              stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
            })
          );
          j--;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      swaps++;
      steps.push(
        makeStep(arr, {
          swapping: [j + 1],
          sorted: Array.from({ length: i + 1 }, (_, k) => k),
          line: 4,
          message: `Insert key ${key} at index ${j + 1}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
    }
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 4,
        message: "Insertion Sort complete!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "merge" || algoKey === "hybridMerge") {
    const threshold = algoKey === "hybridMerge" ? 4 : 1;

    function insertionRange(left, right) {
      for (let i = left + 1; i <= right; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= left) {
          comparisons++;
          steps.push(
            makeStep(arr, {
              comparing: [j, j + 1],
              pointers: { left, right },
              line: 2,
              message: `Hybrid Insertion on [${left}..${right}]: compare arr[${j}] (${arr[j]}) > ${key}`,
              stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
            })
          );
          if (arr[j] > key) {
            arr[j + 1] = arr[j];
            swaps++;
            j--;
          } else break;
        }
        arr[j + 1] = key;
        swaps++;
      }
    }

    function merge(left, mid, right) {
      const leftArr = arr.slice(left, mid + 1);
      const rightArr = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;

      function auxSubarrays(msg, lineNum, highlightArr = {}) {
        return {
          type: "arrays",
          arrays: [
            {
              title: `Temp Left Subarray L (indices ${left}..${mid})`,
              items: [...leftArr],
              comparing: i < leftArr.length ? [i] : [],
              sorted: Array.from({ length: i }, (_, idx) => idx),
              pointers: i < leftArr.length ? { i } : {},
            },
            {
              title: `Temp Right Subarray R (indices ${mid + 1}..${right})`,
              items: [...rightArr],
              comparing: j < rightArr.length ? [j] : [],
              sorted: Array.from({ length: j }, (_, idx) => idx),
              pointers: j < rightArr.length ? { j } : {},
            },
          ],
          ...highlightArr,
          msg,
          lineNum,
        };
      }

      steps.push(
        makeStep(arr, {
          pointers: { left, mid, right },
          auxData: auxSubarrays().type ? { type: "arrays", arrays: auxSubarrays().arrays } : null,
          line: 5,
          message: `Created temp subarrays L=[${leftArr.join(", ")}] and R=[${rightArr.join(", ")}] for merge`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );

      while (i < leftArr.length && j < rightArr.length) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [k],
            pointers: { k, left, right },
            auxData: { type: "arrays", arrays: auxSubarrays().arrays },
            line: 5,
            message: `Compare L[${i}] (${leftArr[i]}) and R[${j}] (${rightArr[j]})`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (leftArr[i] <= rightArr[j]) {
          arr[k] = leftArr[i++];
        } else {
          arr[k] = rightArr[j++];
        }
        swaps++;
        steps.push(
          makeStep(arr, {
            swapping: [k],
            pointers: { k, left, right },
            auxData: { type: "arrays", arrays: auxSubarrays().arrays },
            line: 5,
            message: `Write ${arr[k]} into main arr[${k}]`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        k++;
      }
      while (i < leftArr.length) {
        arr[k] = leftArr[i++];
        swaps++;
        steps.push(
          makeStep(arr, {
            swapping: [k],
            pointers: { k },
            auxData: { type: "arrays", arrays: auxSubarrays().arrays },
            line: 5,
            message: `Copy remaining L element ${arr[k]} into arr[${k}]`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        k++;
      }
      while (j < rightArr.length) {
        arr[k] = rightArr[j++];
        swaps++;
        steps.push(
          makeStep(arr, {
            swapping: [k],
            pointers: { k },
            auxData: { type: "arrays", arrays: auxSubarrays().arrays },
            line: 5,
            message: `Copy remaining R element ${arr[k]} into arr[${k}]`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        k++;
      }
    }

    function mergeSortRec(left, right) {
      if (left >= right) return;
      if (algoKey === "hybridMerge" && right - left + 1 <= threshold) {
        insertionRange(left, right);
        return;
      }
      const mid = Math.floor((left + right) / 2);
      steps.push(
        makeStep(arr, {
          pointers: { left, mid, right },
          line: 2,
          message: `Split [${left}..${right}] at mid = ${mid}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
      mergeSortRec(left, mid);
      mergeSortRec(mid + 1, right);
      merge(left, mid, right);
    }

    mergeSortRec(0, n - 1);
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 5,
        message: `${SORT_INFO[algoKey].name} complete!`,
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "quick") {
    const fixed = new Set();

    function partition(low, high) {
      const pivotVal = arr[high];
      let i = low - 1;
      steps.push(
        makeStep(arr, {
          pivot: high,
          sorted: [...fixed],
          pointers: { low, pivot: high },
          line: 2,
          message: `Choose pivot arr[${high}] = ${pivotVal}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );

      for (let j = low; j < high; j++) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [j, high],
            pivot: high,
            sorted: [...fixed],
            pointers: { low, j, high },
            line: 2,
            message: `Compare arr[${j}] (${arr[j]}) <= pivot (${pivotVal})`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (arr[j] <= pivotVal) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps++;
            steps.push(
              makeStep(arr, {
                swapping: [i, j],
                pivot: high,
                sorted: [...fixed],
                pointers: { i, j },
                line: 2,
                message: `Swap arr[${i}] and arr[${j}]`,
                stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
              })
            );
          }
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      swaps++;
      fixed.add(i + 1);
      steps.push(
        makeStep(arr, {
          swapping: [i + 1, high],
          sorted: [...fixed],
          pointers: { pivot: i + 1 },
          line: 2,
          message: `Pivot ${pivotVal} locked at index ${i + 1}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
      return i + 1;
    }

    function quickRec(low, high) {
      if (low < high) {
        const pi = partition(low, high);
        quickRec(low, pi - 1);
        quickRec(pi + 1, high);
      } else if (low === high) {
        fixed.add(low);
      }
    }

    quickRec(0, n - 1);
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 4,
        message: "Quick Sort complete!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "heap") {
    const sorted = [];

    function heapify(size, root) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      if (left < size) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [largest, left],
            sorted: [...sorted],
            pointers: { root, left },
            line: 3,
            message: `Heapify: compare parent ${arr[largest]} with left child ${arr[left]}`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (arr[left] > arr[largest]) largest = left;
      }
      if (right < size) {
        comparisons++;
        steps.push(
          makeStep(arr, {
            comparing: [largest, right],
            sorted: [...sorted],
            pointers: { root, right },
            line: 3,
            message: `Heapify: compare ${arr[largest]} with right child ${arr[right]}`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        if (arr[right] > arr[largest]) largest = right;
      }
      if (largest !== root) {
        [arr[root], arr[largest]] = [arr[largest], arr[root]];
        swaps++;
        steps.push(
          makeStep(arr, {
            swapping: [root, largest],
            sorted: [...sorted],
            line: 3,
            message: `Swap ${arr[largest]} with ${arr[root]} to maintain Max-Heap`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        heapify(size, largest);
      }
    }

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);

    for (let i = n - 1; i > 0; i--) {
      [arr[0], arr[i]] = [arr[i], arr[0]];
      swaps++;
      sorted.push(i);
      steps.push(
        makeStep(arr, {
          swapping: [0, i],
          sorted: [...sorted],
          line: 2,
          message: `Move max element ${arr[i]} to sorted index ${i}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
      heapify(i, 0);
    }
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 3,
        message: "Heap Sort complete!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "shell") {
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      for (let i = gap; i < n; i++) {
        const temp = arr[i];
        let j = i;
        while (j >= gap) {
          comparisons++;
          steps.push(
            makeStep(arr, {
              comparing: [j - gap, j],
              pointers: { "j-gap": j - gap, j },
              line: 4,
              message: `Gap=${gap}: compare arr[${j - gap}] (${arr[j - gap]}) and temp (${temp})`,
              stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
            })
          );
          if (arr[j - gap] > temp) {
            arr[j] = arr[j - gap];
            swaps++;
            steps.push(
              makeStep(arr, {
                swapping: [j - gap, j],
                pointers: { "j-gap": j - gap, j },
                line: 4,
                message: `Shift ${arr[j]} forward by gap ${gap}`,
                stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
              })
            );
            j -= gap;
          } else break;
        }
        arr[j] = temp;
        swaps++;
      }
    }
    steps.push(
      makeStep(arr, {
        sorted: allIndices(n),
        line: 5,
        message: "Shell Sort complete!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "counting") {
    // Keep exact values when <= 20; otherwise scale cleanly to 0..14 so all 3 arrays fit on screen
    const rawMax = Math.max(0, ...arr);
    const scaled = rawMax > 20;
    const clean = scaled
      ? arr.map((v) => Math.max(0, Math.min(14, Math.round(v / 7))))
      : arr.map((v) => Math.max(0, Math.round(v)));
    const maxVal = Math.max(0, ...clean);
    const count = new Array(maxVal + 1).fill(0);
    const output = new Array(n).fill(null);

    const inputLabel = scaled
      ? "Input Array (scaled 0..14 for Counting Sort)"
      : "Input Array";

    function countingAux(activeCount = [], writtenCount = [], writtenOut = [], outDone = false) {
      return {
        type: "arrays",
        arrays: [
          {
            title: "Count / Prefix-Sum Array (index = key value)",
            items: [...count],
            comparing: activeCount,
            swapping: writtenCount,
            sorted: [],
          },
          {
            title: "Output Array (Sorted Result)",
            items: [...output],
            swapping: writtenOut,
            sorted: outDone ? allIndices(n) : [],
          },
        ],
      };
    }

    steps.push(
      makeStep(clean, {
        mainTitle: inputLabel,
        auxData: countingAux(),
        line: 0,
        message: `Created Count Array (size ${maxVal + 1}) and empty Output Array (size ${n}).`,
        stats: { Comparisons: 0, "Swaps / Writes": swaps },
      })
    );

    for (let i = 0; i < n; i++) {
      count[clean[i]]++;
      swaps++;
      steps.push(
        makeStep(clean, {
          mainTitle: inputLabel,
          comparing: [i],
          pointers: { i },
          auxData: countingAux([], [clean[i]]),
          line: 1,
          message: `Read input[${i}] = ${clean[i]} -> increment count[${clean[i]}] to ${count[clean[i]]}`,
          stats: { Comparisons: 0, "Swaps / Writes": swaps },
        })
      );
    }

    for (let i = 1; i <= maxVal; i++) {
      count[i] += count[i - 1];
      steps.push(
        makeStep(clean, {
          mainTitle: inputLabel,
          auxData: countingAux([i - 1], [i]),
          line: 2,
          message: `Prefix sum: count[${i}] = count[${i}] + count[${i - 1}] = ${count[i]}`,
          stats: { Comparisons: 0, "Swaps / Writes": swaps },
        })
      );
    }

    for (let i = n - 1; i >= 0; i--) {
      const val = clean[i];
      count[val]--;
      const targetIdx = count[val];
      output[targetIdx] = val;
      swaps++;
      steps.push(
        makeStep(clean, {
          mainTitle: inputLabel,
          comparing: [i],
          pointers: { i },
          auxData: countingAux([val], [], [targetIdx]),
          line: 4,
          message: `Place input[${i}] (${val}) into output[${targetIdx}] and decrement count[${val}]`,
          stats: { Comparisons: 0, "Swaps / Writes": swaps },
        })
      );
    }

    steps.push(
      makeStep(clean, {
        mainTitle: inputLabel,
        sorted: allIndices(n),
        auxData: countingAux([], [], [], true),
        line: 4,
        message: "Counting Sort complete! All 3 arrays (Input, Count, Output) shown together.",
        stats: { Comparisons: 0, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "radix") {
    const work = arr.map((v) => Math.max(0, Math.round(v)));
    const maxVal = Math.max(0, ...work);

    for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
      const buckets = Array.from({ length: 10 }, () => []);
      const passOutput = new Array(work.length).fill(null);

      for (let i = 0; i < work.length; i++) {
        const digit = Math.floor(work[i] / exp) % 10;
        buckets[digit].push(work[i]);
        swaps++;
        steps.push(
          makeStep(work, {
            mainTitle: `Input / Current Array (Pass exp = ${exp})`,
            comparing: [i],
            pointers: { i },
            auxData: {
              type: "radix",
              buckets: buckets.map((b) => [...b]),
              passOutput: [...passOutput],
              activeBucket: digit,
              writtenOut: [],
              label: `Digit Buckets (0..9) — Place exp=${exp}`,
            },
            line: 2,
            message: `Place ${work[i]} into digit bucket[${digit}] (${exp}s place)`,
            stats: { Comparisons: 0, "Swaps / Writes": swaps },
          })
        );
      }

      let idx = 0;
      for (let b = 0; b < 10; b++) {
        for (const val of buckets[b]) {
          passOutput[idx] = val;
          work[idx] = val;
          swaps++;
          steps.push(
            makeStep(work, {
              mainTitle: `Main Array (Updating from Pass exp = ${exp})`,
              swapping: [idx],
              pointers: { idx },
              auxData: {
                type: "radix",
                buckets: buckets.map((bk) => [...bk]),
                passOutput: [...passOutput],
                activeBucket: b,
                writtenOut: [idx],
                label: `Collecting Buckets 0..9 -> Pass Output Array (exp=${exp})`,
              },
              line: 3,
              message: `Collect ${val} from bucket[${b}] into output[${idx}]`,
              stats: { Comparisons: 0, "Swaps / Writes": swaps },
            })
          );
          idx++;
        }
      }
    }
    steps.push(
      makeStep(work, {
        sorted: allIndices(work.length),
        line: 3,
        message: "Radix Sort complete!",
        stats: { Comparisons: 0, "Swaps / Writes": swaps },
      })
    );
  } else if (algoKey === "bucket") {
    const numBuckets = 5;
    const minVal = Math.min(...arr);
    const maxVal = Math.max(...arr);
    const span = Math.max(1, maxVal - minVal + 1);
    const buckets = Array.from({ length: numBuckets }, () => []);
    const output = new Array(n).fill(null);

    for (let i = 0; i < n; i++) {
      const bIdx = Math.min(numBuckets - 1, Math.floor(((arr[i] - minVal) / span) * numBuckets));
      buckets[bIdx].push(arr[i]);
      swaps++;
      steps.push(
        makeStep(arr, {
          mainTitle: "Input Array",
          comparing: [i],
          pointers: { i },
          auxData: {
            type: "buckets_and_output",
            buckets: buckets.map((b) => [...b]),
            output: [...output],
            activeBucket: bIdx,
            writtenOut: [],
            label: "Distributing Input into 5 Range Buckets",
          },
          line: 1,
          message: `Place ${arr[i]} into Bucket ${bIdx}`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
    }

    let idx = 0;
    for (let b = 0; b < numBuckets; b++) {
      buckets[b].sort((a, c) => {
        comparisons++;
        return a - c;
      });
      steps.push(
        makeStep(arr, {
          mainTitle: "Input Array",
          auxData: {
            type: "buckets_and_output",
            buckets: buckets.map((bk) => [...bk]),
            output: [...output],
            activeBucket: b,
            writtenOut: [],
            label: `Sorted Bucket ${b}`,
          },
          line: 2,
          message: `Sort Bucket ${b}: [${buckets[b].join(", ")}]`,
          stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
        })
      );
      for (const val of buckets[b]) {
        output[idx] = val;
        swaps++;
        steps.push(
          makeStep(arr, {
            mainTitle: "Input Array",
            auxData: {
              type: "buckets_and_output",
              buckets: buckets.map((bk) => [...bk]),
              output: [...output],
              activeBucket: b,
              writtenOut: [idx],
              label: "Concatenating Sorted Buckets into Output Array",
            },
            line: 3,
            message: `Write ${val} from Bucket ${b} into output[${idx}]`,
            stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
          })
        );
        idx++;
      }
    }
    steps.push(
      makeStep(output, {
        mainTitle: "Final Sorted Output Array",
        sorted: allIndices(n),
        auxData: {
          type: "buckets_and_output",
          buckets: buckets.map((bk) => [...bk]),
          output: [...output],
          activeBucket: -1,
          writtenOut: [],
          outDone: true,
          label: "All Buckets Concatenated",
        },
        line: 3,
        message: "Bucket Sort complete!",
        stats: { Comparisons: comparisons, "Swaps / Writes": swaps },
      })
    );
  }

  return steps;
}
