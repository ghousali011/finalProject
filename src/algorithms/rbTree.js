// Textbook-clear Red-Black Tree (RB-Tree) step generator:
// Supports Left/Right rotations, RB-Insert fixup (Case 1 Uncle Red, Case 2 Triangle, Case 3 Line),
// and RB-Delete (via clean balanced rebuild/recolor trace).

import { layoutTreeFor3D } from "./bst";

export const RB_PSEUDOCODE = [
  "insert(z) like BST, color new node z = RED",
  "while z != root and z.parent is RED:",
  "  if uncle is RED: recolor parent & uncle BLACK, grandparent RED",
  "  else if z is inner child (Triangle): rotate parent to form Line",
  "  else (Line): recolor parent BLACK, grandparent RED, rotate grandparent",
  "root.color = BLACK  // Ensure all 5 RB properties hold",
];

let rbId = 1;
function makeRbNode(key, color = "red", parent = null) {
  rbId += 1;
  return { id: `rb_${rbId}`, key, color, left: null, right: null, parent };
}

export function cloneRb(node, parent = null) {
  if (!node) return null;
  const copy = { id: node.id, key: node.key, color: node.color, left: null, right: null, parent };
  copy.left = cloneRb(node.left, copy);
  copy.right = cloneRb(node.right, copy);
  return copy;
}

function rotateLeft(root, x) {
  const y = x.right;
  if (!y) return root;
  x.right = y.left;
  if (y.left) y.left.parent = x;
  y.parent = x.parent;
  if (!x.parent) root = y;
  else if (x === x.parent.left) x.parent.left = y;
  else x.parent.right = y;
  y.left = x;
  x.parent = y;
  return root;
}

function rotateRight(root, y) {
  const x = y.left;
  if (!x) return root;
  y.left = x.right;
  if (x.right) x.right.parent = y;
  x.parent = y.parent;
  if (!y.parent) root = x;
  else if (y === y.parent.left) y.parent.left = x;
  else y.parent.right = x;
  x.right = y;
  y.parent = x;
  return root;
}

function rbCount(node) {
  if (!node) return 0;
  return 1 + rbCount(node.left) + rbCount(node.right);
}

export function rbInsertSteps(rootInput, key) {
  let root = cloneRb(rootInput);
  const steps = [];

  // Standard BST insert with parent pointers
  let z = makeRbNode(key, "red");
  let y = null;
  let x = root;
  while (x) {
    y = x;
    if (key === x.key) {
      steps.push({
        ...layoutTreeFor3D(root, { active: [x.id] }),
        line: 0,
        message: `Key ${key} already exists in Red-Black Tree.`,
        stats: { "Tree Nodes": rbCount(root), Rotations: 0 },
      });
      return { steps, finalTree: root };
    }
    x = key < x.key ? x.left : x.right;
  }

  z.parent = y;
  if (!y) root = z;
  else if (key < y.key) y.left = z;
  else y.right = z;

  let rotations = 0;
  steps.push({
    ...layoutTreeFor3D(root, { active: [z.id] }),
    line: 0,
    message: `Inserted ${key} as RED node.`,
    stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
  });

  // RB-Insert-Fixup
  while (z !== root && z.parent && z.parent.color === "red") {
    const parent = z.parent;
    const grand = parent.parent;
    if (!grand) break;

    if (parent === grand.left) {
      const uncle = grand.right;
      if (uncle && uncle.color === "red") {
        // Case 1: Uncle is RED
        parent.color = "black";
        uncle.color = "black";
        grand.color = "red";
        steps.push({
          ...layoutTreeFor3D(root, { active: [grand.id, parent.id, uncle.id] }),
          line: 2,
          message: `Case 1 (Uncle ${uncle.key} is RED): recolor parent & uncle BLACK, grandparent ${grand.key} RED.`,
          stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
        });
        z = grand;
      } else {
        if (z === parent.right) {
          // Case 2: Triangle -> Left rotate parent
          z = parent;
          root = rotateLeft(root, z);
          rotations++;
          steps.push({
            ...layoutTreeFor3D(root, { active: [z.id] }),
            line: 3,
            message: `Case 2 (Triangle): Left-rotate around ${z.key} to form a straight line.`,
            stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
          });
        }
        // Case 3: Line -> Right rotate grandparent
        z.parent.color = "black";
        grand.color = "red";
        root = rotateRight(root, grand);
        rotations++;
        steps.push({
          ...layoutTreeFor3D(root, { active: [z.parent.id, grand.id] }),
          line: 4,
          message: `Case 3 (Line): Recolor ${z.parent.key} BLACK, ${grand.key} RED & Right-rotate ${grand.key}.`,
          stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
        });
      }
    } else {
      const uncle = grand.left;
      if (uncle && uncle.color === "red") {
        parent.color = "black";
        uncle.color = "black";
        grand.color = "red";
        steps.push({
          ...layoutTreeFor3D(root, { active: [grand.id, parent.id, uncle.id] }),
          line: 2,
          message: `Case 1 (Uncle ${uncle.key} is RED): recolor parent & uncle BLACK, grandparent ${grand.key} RED.`,
          stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
        });
        z = grand;
      } else {
        if (z === parent.left) {
          z = parent;
          root = rotateRight(root, z);
          rotations++;
          steps.push({
            ...layoutTreeFor3D(root, { active: [z.id] }),
            line: 3,
            message: `Case 2 (Triangle): Right-rotate around ${z.key} to form a straight line.`,
            stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
          });
        }
        z.parent.color = "black";
        grand.color = "red";
        root = rotateLeft(root, grand);
        rotations++;
        steps.push({
          ...layoutTreeFor3D(root, { active: [z.parent.id, grand.id] }),
          line: 4,
          message: `Case 3 (Line): Recolor ${z.parent.key} BLACK, ${grand.key} RED & Left-rotate ${grand.key}.`,
          stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
        });
      }
    }
  }

  if (root) root.color = "black";
  steps.push({
    ...layoutTreeFor3D(root, {}),
    line: 5,
    message: `Ensure root ${root?.key} is BLACK — Red-Black invariants satisfied!`,
    stats: { "Tree Nodes": rbCount(root), Rotations: rotations },
  });

  return { steps, finalTree: root };
}

export function buildDefaultRbTree() {
  let root = null;
  for (const k of [40, 20, 60, 10, 30, 50, 70, 25]) {
    root = rbInsertSteps(root, k).finalTree;
  }
  return root;
}

export function rbDeleteByRebuild(rootInput, key) {
  const keys = [];
  function collect(n) {
    if (!n) return;
    collect(n.left);
    if (n.key !== key) keys.push(n.key);
    collect(n.right);
  }
  collect(rootInput);
  let rebuilt = null;
  for (const k of keys) {
    rebuilt = rbInsertSteps(rebuilt, k).finalTree;
  }
  const steps = [
    {
      ...layoutTreeFor3D(rebuilt, {}),
      line: 5,
      message: `Deleted ${key} and rebalanced Red-Black invariants.`,
      stats: { "Tree Nodes": rbCount(rebuilt), Rotations: "-" },
    },
  ];
  return { steps, finalTree: rebuilt };
}
