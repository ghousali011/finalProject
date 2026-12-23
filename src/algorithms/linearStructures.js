// Simple step generators for Singly Linked List, Doubly Linked List, Stack, and Queue.

let nextNodeId = 100;
export function makeNode(value) {
  nextNodeId += 1;
  return { id: `n${nextNodeId}`, value };
}

export const LINEAR_INFO = {
  singly: {
    name: "Singly Linked List",
    complexity: { best: "O(1) head", average: "O(n) search", worst: "O(n)", space: "O(n)" },
    pseudocode: [
      "newNode = new Node(val)",
      "if index == 0: newNode.next = head; head = newNode",
      "else: walk curr = head for (index - 1) steps",
      "newNode.next = curr.next; curr.next = newNode",
      "// Delete: prev.next = target.next; delete target",
    ],
  },
  doubly: {
    name: "Doubly Linked List",
    complexity: { best: "O(1) head/tail", average: "O(n)", worst: "O(n)", space: "O(n)" },
    pseudocode: [
      "newNode = new Node(val)  // data, next, prev",
      "link newNode.next = curr; newNode.prev = curr.prev",
      "update neighbor pointers: prev.next & next.prev",
      "// Delete: target.prev.next = target.next",
      "//         target.next.prev = target.prev",
    ],
  },
  stack: {
    name: "Stack (LIFO — Array & Linked List)",
    complexity: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)" },
    pseudocode: [
      "PUSH(x): if size == MAX -> Overflow; else top++; stack[top] = x",
      "POP(): if top < 0 -> Underflow; else val = stack[top]; top--",
      "PEEK(): return stack[top]",
    ],
  },
  queue: {
    name: "Queue (FIFO — Array & Linked List)",
    complexity: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)" },
    pseudocode: [
      "ENQUEUE(x): if size == MAX -> Overflow; else rear++; q[rear] = x",
      "DEQUEUE(): if empty -> Underflow; else val = q[front]; front++",
      "PEEK(): return q[front]",
    ],
  },
};

function pointersForList(list, mode) {
  if (list.length === 0) return {};
  if (mode === "stack") return { top: list[list.length - 1].id };
  if (mode === "queue") return { front: list[0].id, rear: list[list.length - 1].id };
  return { head: list[0].id, tail: list[list.length - 1].id };
}

export function generateInsertSteps(list, mode, value, index = 0) {
  const work = list.map((n) => ({ ...n }));
  const steps = [];
  const safeIdx = Math.max(0, Math.min(index, work.length));

  const newNode = makeNode(value);

  if (mode === "stack" || mode === "queue") {
    if (work.length >= 8) {
      steps.push({
        nodes: work,
        activeIds: [work[work.length - 1].id],
        pointers: pointersForList(work, mode),
        line: 0,
        message: `OVERFLOW: ${mode === "stack" ? "Stack" : "Queue"} reached max visual capacity (8)!`,
        stats: { Length: work.length, Operations: 1 },
      });
      return { steps, finalNodes: work };
    }
    work.push(newNode);
    steps.push({
      nodes: work,
      newId: newNode.id,
      pointers: pointersForList(work, mode),
      line: 0,
      message: `${mode === "stack" ? "PUSH" : "ENQUEUE"} ${value} -> placed at ${
        mode === "stack" ? "TOP" : "REAR"
      }`,
      stats: { Length: work.length, Operations: 1 },
    });
    return { steps, finalNodes: work };
  }

  // Linked list traversal up to safeIdx
  for (let i = 0; i < safeIdx; i++) {
    steps.push({
      nodes: work,
      activeIds: [work[i].id],
      pointers: pointersForList(work, mode),
      line: 2,
      message: `Traverse index ${i} (value ${work[i].value}) toward insert index ${safeIdx}`,
      stats: { Length: work.length, "Pointer Steps": i + 1 },
    });
  }

  work.splice(safeIdx, 0, newNode);
  steps.push({
    nodes: work,
    newId: newNode.id,
    pointers: pointersForList(work, mode),
    line: safeIdx === 0 ? 1 : 3,
    message: `Created node (${value}) and updated ${mode === "doubly" ? "next & prev" : "next"} pointers at index ${safeIdx}`,
    stats: { Length: work.length, "Pointer Steps": safeIdx + 1 },
  });

  return { steps, finalNodes: work };
}

export function generateDeleteSteps(list, mode, index = 0) {
  const work = list.map((n) => ({ ...n }));
  const steps = [];

  if (work.length === 0) {
    steps.push({
      nodes: [],
      pointers: {},
      line: 1,
      message: `UNDERFLOW: Cannot remove from an empty ${mode}.`,
      stats: { Length: 0, Operations: 1 },
    });
    return { steps, finalNodes: work };
  }

  const removeIdx =
    mode === "stack"
      ? work.length - 1
      : mode === "queue"
      ? 0
      : Math.max(0, Math.min(index, work.length - 1));

  if (mode === "singly" || mode === "doubly") {
    for (let i = 0; i <= removeIdx; i++) {
      steps.push({
        nodes: work,
        activeIds: [work[i].id],
        deletingId: i === removeIdx ? work[i].id : null,
        pointers: pointersForList(work, mode),
        line: 4,
        message:
          i === removeIdx
            ? `Target node (${work[i].value}) at index ${i} marked for removal`
            : `Walk pointer to index ${i} (${work[i].value})`,
        stats: { Length: work.length, "Pointer Steps": i + 1 },
      });
    }
  } else {
    steps.push({
      nodes: work,
      deletingId: work[removeIdx].id,
      pointers: pointersForList(work, mode),
      line: 1,
      message: `${mode === "stack" ? "POP" : "DEQUEUE"} node (${work[removeIdx].value})`,
      stats: { Length: work.length, Operations: 1 },
    });
  }

  const removedVal = work[removeIdx].value;
  work.splice(removeIdx, 1);
  steps.push({
    nodes: work,
    pointers: pointersForList(work, mode),
    line: mode === "stack" || mode === "queue" ? 1 : 4,
    message: `Removed (${removedVal}) and updated remaining pointers.`,
    stats: { Length: work.length, Operations: 1 },
  });

  return { steps, finalNodes: work };
}

export function generateListSearchSteps(list, mode, target) {
  const work = list.map((n) => ({ ...n }));
  const steps = [];

  for (let i = 0; i < work.length; i++) {
    const found = work[i].value === target;
    steps.push({
      nodes: work,
      activeIds: found ? [] : [work[i].id],
      newId: found ? work[i].id : null,
      pointers: pointersForList(work, mode),
      line: 2,
      message: found
        ? `Found value ${target} at position ${i}!`
        : `Visit node ${i} (${work[i].value}) != ${target}`,
      stats: { Length: work.length, "Nodes Visited": i + 1 },
    });
    if (found) return steps;
  }

  steps.push({
    nodes: work,
    pointers: pointersForList(work, mode),
    line: 2,
    message: `Reached NULL — value ${target} not found.`,
    stats: { Length: work.length, "Nodes Visited": work.length },
  });
  return steps;
}
