// Simple, textbook-readable Binary Search Tree (BST) implementation & step generator.

export const BST_PSEUDOCODE = {
  insert: [
    "function insert(node, key):",
    "  if node == NULL: return new Node(key)",
    "  if key < node.data: node.left = insert(node.left, key)",
    "  else if key > node.data: node.right = insert(node.right, key)",
    "  return node",
  ],
  search: [
    "function search(node, key):",
    "  if node == NULL or node.data == key: return node",
    "  if key < node.data: return search(node.left, key)",
    "  return search(node.right, key)",
  ],
  delete: [
    "function delete(node, key):",
    "  find target node in BST",
    "  if 0 or 1 child: replace node with child (or NULL)",
    "  if 2 children: find in-order successor (min of right subtree)",
    "  copy successor key, delete successor from right subtree",
  ],
  traverse: [
    "In-Order:   Left -> Root -> Right  (sorted order)",
    "Pre-Order:  Root -> Left -> Right",
    "Post-Order: Left -> Right -> Root",
    "Min / Max:  walk leftmost / rightmost branch",
  ],
};

let bstId = 1;
export function createBstNode(key) {
  bstId += 1;
  return { id: `bst_${bstId}`, key, left: null, right: null };
}

export function cloneBst(node) {
  if (!node) return null;
  return {
    id: node.id,
    key: node.key,
    left: cloneBst(node.left),
    right: cloneBst(node.right),
  };
}

export function insertPlainBst(root, key) {
  if (!root) return createBstNode(key);
  if (key < root.key) root.left = insertPlainBst(root.left, key);
  else if (key > root.key) root.right = insertPlainBst(root.right, key);
  return root;
}

/**
 * Converts a binary tree object into 3D coordinates { nodes, edges } for Tree3D.
 */
export function layoutTreeFor3D(root, highlights = {}) {
  const nodes = [];
  const edges = [];

  function walk(node, depth, x, spread) {
    if (!node) return;
    const y = 2.6 - depth * 1.45;
    let colorType = node.color || "default";
    if (highlights.found === node.id) colorType = "found";
    else if (highlights.successor === node.id) colorType = "successor";
    else if (highlights.active?.includes(node.id)) colorType = "active";

    nodes.push({
      id: node.id,
      label: String(node.key),
      x,
      y,
      z: 0,
      colorType,
    });

    if (node.left) {
      edges.push({
        fromId: node.id,
        toId: node.left.id,
        active:
          highlights.active?.includes(node.id) &&
          (highlights.active?.includes(node.left.id) || highlights.found === node.left.id),
      });
      walk(node.left, depth + 1, x - spread, spread * 0.56);
    }
    if (node.right) {
      edges.push({
        fromId: node.id,
        toId: node.right.id,
        active:
          highlights.active?.includes(node.id) &&
          (highlights.active?.includes(node.right.id) || highlights.found === node.right.id),
      });
      walk(node.right, depth + 1, x + spread, spread * 0.56);
    }
  }

  walk(root, 0, 0, 3.8);
  return { nodes, edges };
}

export function bstInsertSteps(root, key) {
  const work = cloneBst(root);
  const steps = [];
  const path = [];
  let comparisons = 0;

  if (!work) {
    const created = createBstNode(key);
    const visual = layoutTreeFor3D(created, { found: created.id });
    steps.push({
      ...visual,
      line: 1,
      message: `Tree was empty -> inserted ${key} as root.`,
      stats: { Comparisons: 0, "Tree Nodes": countNodes(created) },
    });
    return { steps, finalTree: created };
  }

  let curr = work;
  while (curr) {
    path.push(curr.id);
    comparisons++;
    if (key === curr.key) {
      steps.push({
        ...layoutTreeFor3D(work, { found: curr.id, active: path }),
        line: 1,
        message: `Key ${key} already exists in BST.`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      return { steps, finalTree: work };
    }
    if (key < curr.key) {
      steps.push({
        ...layoutTreeFor3D(work, { active: [...path] }),
        line: 2,
        message: `${key} < ${curr.key} -> move to LEFT child`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      if (!curr.left) {
        curr.left = createBstNode(key);
        steps.push({
          ...layoutTreeFor3D(work, { found: curr.left.id, active: path }),
          line: 1,
          message: `Inserted ${key} as left child of ${curr.key}.`,
          stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
        });
        break;
      }
      curr = curr.left;
    } else {
      steps.push({
        ...layoutTreeFor3D(work, { active: [...path] }),
        line: 3,
        message: `${key} > ${curr.key} -> move to RIGHT child`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      if (!curr.right) {
        curr.right = createBstNode(key);
        steps.push({
          ...layoutTreeFor3D(work, { found: curr.right.id, active: path }),
          line: 1,
          message: `Inserted ${key} as right child of ${curr.key}.`,
          stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
        });
        break;
      }
      curr = curr.right;
    }
  }
  return { steps, finalTree: work };
}

export function bstSearchSteps(root, key) {
  const steps = [];
  const path = [];
  let curr = root;
  const keys = [];
  const snapshot = (missing = false) => ({
    target: key, current: path.at(-1), keys: [...keys], missing,
  });

  while (curr) {
    path.push(curr.id);
    keys.push(curr.key);
    if (curr.key === key) {
      steps.push({
        ...layoutTreeFor3D(root, { found: curr.id, active: path }),
        search: snapshot(),
        line: 1,
        message: `Found ${key}!`,
        stats: { Comparisons: keys.length, "Tree Nodes": countNodes(root) },
      });
      return steps;
    }
    const goLeft = key < curr.key;
    steps.push({
      ...layoutTreeFor3D(root, { active: [...path] }),
      search: snapshot(),
      line: goLeft ? 2 : 3,
      message: `${key} ${goLeft ? "<" : ">"} ${curr.key} -> go ${goLeft ? "LEFT" : "RIGHT"}`,
      stats: { Comparisons: keys.length, "Tree Nodes": countNodes(root) },
    });
    curr = goLeft ? curr.left : curr.right;
  }

  steps.push({
    ...layoutTreeFor3D(root, { active: path }),
    search: snapshot(true),
    line: 1,
    message: `Reached NULL -> ${key} is not in the BST.`,
    stats: { Comparisons: keys.length, "Tree Nodes": countNodes(root) },
  });
  return steps;
}

export function bstDeleteSteps(root, key) {
  const work = cloneBst(root);
  const steps = [];
  let comparisons = 0;

  function removeNode(node, k, path) {
    if (!node) return null;
    path.push(node.id);
    comparisons++;
    if (k < node.key) {
      steps.push({
        ...layoutTreeFor3D(work, { active: [...path] }),
        line: 1,
        message: `${k} < ${node.key} -> search left subtree`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      node.left = removeNode(node.left, k, path);
      return node;
    }
    if (k > node.key) {
      steps.push({
        ...layoutTreeFor3D(work, { active: [...path] }),
        line: 1,
        message: `${k} > ${node.key} -> search right subtree`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      node.right = removeNode(node.right, k, path);
      return node;
    }

    // Found node
    if (!node.left && !node.right) {
      steps.push({
        ...layoutTreeFor3D(work, { successor: node.id }),
        line: 2,
        message: `Node ${k} is a leaf -> delete directly.`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      return null;
    }
    if (!node.left || !node.right) {
      steps.push({
        ...layoutTreeFor3D(work, { successor: node.id }),
        line: 2,
        message: `Node ${k} has 1 child -> replace with its child.`,
        stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
      });
      return node.left || node.right;
    }

    // 2 children -> find in-order successor
    let succ = node.right;
    while (succ.left) succ = succ.left;
    steps.push({
      ...layoutTreeFor3D(work, { active: [node.id], successor: succ.id }),
      line: 3,
      message: `Node ${k} has 2 children -> in-order successor is ${succ.key}`,
      stats: { Comparisons: comparisons, "Tree Nodes": countNodes(work) },
    });
    node.key = succ.key;
    node.right = removeNode(node.right, succ.key, []);
    return node;
  }

  const finalTree = removeNode(work, key, []);
  steps.push({
    ...layoutTreeFor3D(finalTree, {}),
    line: 4,
    message: `BST delete operation for ${key} finished.`,
    stats: { Comparisons: comparisons, "Tree Nodes": countNodes(finalTree) },
  });
  return { steps, finalTree };
}

export function bstTraversalSteps(root, order = "inorder") {
  const steps = [];
  const sequence = [];

  function walk(node) {
    if (!node) return;
    if (order === "preorder") {
      sequence.push(node.key);
      steps.push({
        ...layoutTreeFor3D(root, { found: node.id }),
        output: [...sequence],
        line: 1,
        message: `Pre-Order visit: ${node.key}`,
        stats: { Visited: sequence.length, "Tree Nodes": countNodes(root) },
      });
    }
    walk(node.left);
    if (order === "inorder") {
      sequence.push(node.key);
      steps.push({
        ...layoutTreeFor3D(root, { found: node.id }),
        output: [...sequence],
        line: 0,
        message: `In-Order visit: ${node.key}`,
        stats: { Visited: sequence.length, "Tree Nodes": countNodes(root) },
      });
    }
    walk(node.right);
    if (order === "postorder") {
      sequence.push(node.key);
      steps.push({
        ...layoutTreeFor3D(root, { found: node.id }),
        output: [...sequence],
        line: 2,
        message: `Post-Order visit: ${node.key}`,
        stats: { Visited: sequence.length, "Tree Nodes": countNodes(root) },
      });
    }
  }

  walk(root);
  if (steps.length === 0) {
    steps.push({
      ...layoutTreeFor3D(root, {}),
      output: [],
      line: 0,
      message: "Tree is empty.",
      stats: { Visited: 0, "Tree Nodes": 0 },
    });
  }
  return steps;
}

export function bstExtremumOrNeighborSteps(root, mode) {
  const steps = [];
  if (!root) return steps;
  const path = [];
  let curr = root;

  if (mode === "min" || mode === "max") {
    while (curr) {
      path.push(curr.id);
      const next = mode === "min" ? curr.left : curr.right;
      steps.push({
        ...layoutTreeFor3D(root, { found: next ? null : curr.id, active: [...path] }),
        line: 3,
        message: next
          ? `Move ${mode === "min" ? "LEFT" : "RIGHT"} from ${curr.key}`
          : `${mode === "min" ? "Minimum" : "Maximum"} key is ${curr.key}!`,
        stats: { "Steps Taken": path.length, "Tree Nodes": countNodes(root) },
      });
      curr = next;
    }
  }
  return steps;
}

export function bstSuccessorPredecessorSteps(root, key, type = "successor") {
  const steps = [];
  const inOrderNodes = [];
  function fill(n) {
    if (!n) return;
    fill(n.left);
    inOrderNodes.push(n);
    fill(n.right);
  }
  fill(root);
  const idx = inOrderNodes.findIndex((n) => n.key === key);
  if (idx === -1) {
    steps.push({
      ...layoutTreeFor3D(root, {}),
      line: 3,
      message: `Key ${key} not found in BST.`,
      stats: { "Tree Nodes": inOrderNodes.length },
    });
    return steps;
  }
  const neighborIdx = type === "successor" ? idx + 1 : idx - 1;
  const targetNode = inOrderNodes[idx];
  const neighbor = inOrderNodes[neighborIdx];
  steps.push({
    ...layoutTreeFor3D(root, {
      active: [targetNode.id],
      found: neighbor ? neighbor.id : null,
    }),
    line: 3,
    message: neighbor
      ? `${type === "successor" ? "Successor" : "Predecessor"} of ${key} is ${neighbor.key}`
      : `${key} has no ${type} in the BST.`,
    stats: { "Tree Nodes": inOrderNodes.length },
  });
  return steps;
}

export function countNodes(node) {
  if (!node) return 0;
  return 1 + countNodes(node.left) + countNodes(node.right);
}
