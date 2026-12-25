import test from "node:test";
import assert from "node:assert/strict";
import { makeNode, generateInsertSteps, generateDeleteSteps, initialStep } from "../src/algorithms/linearStructures.js";

for (const mode of ["singly", "doubly", "stack", "queue"]) {
  test(mode + " preserves each snapshot and repairs endpoints", () => {
    for (let n = 0; n <= 4; n++) {
      const original = Array.from({ length: n }, (_, i) => makeNode(i));
      for (let index = 0; index <= n; index++) {
        const insert = generateInsertSteps(original, mode, 99, index);
        const at = ["stack", "queue"].includes(mode) ? n : index;
        const values = original.map(node => node.value);
        values.splice(at, 0, 99);
        assert.deepEqual(insert.finalNodes.map(node => node.value), values);
        assert.equal(insert.steps[0].blocks.length, n);
        assert.ok(insert.steps.some(s => s.looseId && s.blocks.length === n + 1 && s.nodes.length === n));
        const removal = generateDeleteSteps(insert.finalNodes, mode, index);
        values.splice(mode === "queue" ? 0 : at, 1);
        assert.deepEqual(removal.finalNodes.map(node => node.value), values);
        const isolated = removal.steps.at(-3);
        const old = isolated.blocks.find(b => b.id === isolated.looseId);
        assert.ok(old && !old.next && !old.prev);
        assert.equal(removal.steps.at(-2).blocks.length, n);
        for (const { steps, finalNodes } of [insert, removal]) {
          const expected = initialStep(finalNodes, mode);
          assert.deepEqual(steps.at(-1).blocks, expected.blocks);
          assert.deepEqual(steps.at(-1).pointers, expected.pointers);
          for (const { blocks, pointers } of steps) {
            const ids = new Set(blocks.map(b => b.id));
            for (const id of [...Object.values(pointers), ...blocks.flatMap(b => [b.next, b.prev])]) {
              if (id) assert.ok(ids.has(id));
            }
          }
        }
      }
    }
    assert.match(generateDeleteSteps([], mode).steps[0].message, /Underflow/);
  });
}
