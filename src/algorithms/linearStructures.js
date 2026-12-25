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

// Storage order is bottom-to-top for stacks and front-to-back otherwise.
// Links are independent of storage order while an operation is in progress.
function memory(list, mode) {
  const stack = mode === "stack";
  const first = list[0]?.id ?? null;
  const last = list.at(-1)?.id ?? null;
  const pointers = stack ? { top: last } : mode === "queue"
    ? { front: first, rear: last } : { head: first, tail: last };
  const blocks = list.map((node, i) => ({
    ...node,
    next: list[i + (stack ? -1 : 1)]?.id ?? null,
    ...(mode === "doubly" && { prev: list[i - 1]?.id ?? null }),
  }));
  const steps = [];
  const nodes = [...list];
  function record(code, message, active = null, extra = {}) {
    steps.push({
      code, message, line: steps.length,
      nodes: [...nodes],
      blocks: blocks.map(block => ({ ...block })),
      pointers: { ...pointers },
      activeIds: active ? [active.id] : [],
      stats: { Length: nodes.length, "Allocated nodes": blocks.length },
      ...extra,
    });
  }
  return { nodes, blocks, pointers, steps, record };
}

export function initialStep(list, mode) {
  const { record, steps } = memory(list, mode);
  record("ready", "Choose an operation to follow each pointer change.");
  return steps[0];
}

function edit(list, mode, index, inserting, value) {
  const { nodes, blocks, pointers, steps, record } = memory(list, mode);
  const result = { steps, finalNodes: nodes };
  const stack = mode === "stack";
  const queue = mode === "queue";
  const double = mode === "doubly";
  const first = stack ? "top" : queue ? "front" : "head";
  const last = queue ? "rear" : "tail";
  const size = list.length;
  const name = stack ? (inserting ? "Push" : "Pop") : queue
    ? (inserting ? "Enqueue" : "Dequeue") : (inserting ? "Insert" : "Delete");
  const limit = inserting ? size : size - 1;
  const at = stack ? limit : queue ? (inserting ? size : 0) : index;

  if (!inserting && !size) {
    record("if empty: return UNDERFLOW", "Underflow. There is no node to remove.");
    return result;
  }
  if (inserting && (stack || queue) && size >= 8) {
    record("if size == 8: return OVERFLOW", "Overflow. All eight positions are occupied.");
    return result;
  }
  if (!Number.isInteger(at) || at < 0 || at > limit) {
    record("check index", `Choose an integer index from 0 to ${limit}.`);
    return result;
  }

  record(`${name} · size = ${size}`, inserting
    ? `${name} ${value} at index ${at}. The original structure is still intact.`
    : `${name} the node at index ${at}. Keep its value before releasing it.`);
  if (!stack && !queue) {
    for (let i = 0; i < at; i++) {
      record(i ? "before = before.next" : "before = head",
        `Index ${i} contains ${list[i].value}.${i === at - 1 ? " This is the predecessor." : " Follow next."}`, list[i]);
    }
  }

  const before = stack ? null : blocks[at - 1];
  const after = blocks[stack ? at - 1 : at + (inserting ? 0 : 1)];
  const ref = node => node ? String(node.value) : "NULL";
  const prevName = queue ? "rear" : "before";

  if (inserting) {
    const node = makeNode(value);
    const fresh = { id: node.id, value: "—", next: null, ...(double && { prev: null }) };
    blocks.splice(at, 0, fresh);
    const add = (code, message, loose = true) =>
      record(code, message, fresh, { newId: node.id, looseId: loose ? node.id : null });
    add("new = allocate()", "Reserve a separate node. Its links start at NULL.");
    fresh.value = value;
    add(`new.data = ${value}`, `Write ${value} into the new node. No existing link has changed.`);
    fresh.next = after?.id ?? null;
    add(`new.next = ${stack ? "top" : before ? prevName + ".next" : first}`,
      `Set the new node’s next link to ${ref(after)} before changing the incoming pointer.`);
    if (double) {
      fresh.prev = before?.id ?? null;
      add(`new.prev = ${before ? "before" : "NULL"}`, `Set the new node’s previous link to ${ref(before)}.`);
      if (after) {
        after.prev = fresh.id;
        add("after.prev = new", `Redirect the backward link of ${after.value} to ${value}.`);
      }
    }
    if (before) before.next = fresh.id;
    else pointers[first] = fresh.id;
    nodes.splice(at, 0, node);
    add(`${before ? prevName + ".next" : first} = new`,
      `Connect ${before ? before.value + ".next" : first} to ${value}. The new node is now reachable.`, false);
    if (!stack && !after) {
      pointers[last] = fresh.id;
      add(`${last} = new`, `Move ${last} to the new last node, ${value}.`, false);
    }
    record("size++", `${name} complete. The structure now holds ${nodes.length} nodes.`, node);
  } else {
    const old = blocks[at];
    const remove = (code, message, detached = false) =>
      record(code, message, old, { deletingId: old.id, looseId: detached ? old.id : null });
    remove(`old = ${before ? "before.next" : first}`, `Keep a reference to ${old.value} so it can be released safely.`);
    remove("saved = old.data", `Save ${old.value} as the result.`);
    remove("after = old.next", `Remember the next node, ${ref(after)}, before unlinking.`);
    if (before) before.next = old.next;
    else pointers[first] = old.next;
    nodes.splice(at, 1);
    remove(`${before ? "before.next" : first} = after`,
      `Redirect ${before ? before.value + ".next" : first} to ${ref(after)}. Keep old in memory.`, true);
    if (double && after) {
      after.prev = old.prev;
      remove("after.prev = old.prev", `Repair the backward link of ${after.value} to ${ref(before)}.`, true);
    }
    if (!stack && !after) {
      pointers[last] = before?.id ?? null;
      remove(`${last} = ${before ? "before" : "NULL"}`, `Update ${last} to ${ref(before)}.`, true);
    }
    old.next = null;
    remove("old.next = NULL", "Clear the removed node’s outgoing next link.", true);
    if (double) {
      old.prev = null;
      remove("old.prev = NULL", "Clear the previous link. The node is fully isolated.", true);
    }
    blocks.splice(at, 1);
    record("release(old)", `Discard the isolated node. Its saved value is still ${old.value}.`);
    record("size--; return saved", `${name} returned ${old.value}. Remaining nodes: ${nodes.length}.`);
  }
  return result;
}

export function generateInsertSteps(list, mode, value, index = 0) {
  return edit(list, mode, index, true, value);
}

export function generateDeleteSteps(list, mode, index = 0) {
  return edit(list, mode, index, false);
}

export function generateListSearchSteps(list, mode, target) {
  const { steps, record } = memory(list, mode);
  const order = mode === "stack" ? [...list].reverse() : list;
  for (const node of order) {
    const found = node.value === target;
    record(found ? "return current" : "current = current.next",
      found ? `Found ${target} at index ${list.indexOf(node)}.` : `${node.value} differs from ${target}. Follow next.`,
      node, found ? { newId: node.id } : {});
    if (found) return steps;
  }
  record("return NULL", `Reached NULL. No node contains ${target}.`);
  return steps;
}
