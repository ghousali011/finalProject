// Simple step generators for Hash Tables (Chaining & Open Addressing)
// Supports Modular h(k) = k mod n and Universal Hashing h_{a,b}(x) = ((ax + b) mod p) mod n.

export const HASH_PSEUDOCODE = {
  chaining: [
    "idx = hash(key)  // mod tableSize or universal h_{a,b}",
    "bucket[idx].append(key)  // linked list at bucket idx",
    "// Search: scan linked list in bucket[idx]",
    "// Load factor alpha = items / tableSize",
  ],
  linear: [
    "start = hash(key)",
    "for step = 0 to tableSize - 1:",
    "  idx = (start + step) mod tableSize",
    "  if slot[idx] is EMPTY: place key; return",
    "  else: collision! probe next slot",
  ],
  quadratic: [
    "start = hash(key)",
    "for step = 0 to tableSize - 1:",
    "  idx = (start + step * step) mod tableSize",
    "  if slot[idx] is EMPTY: place key; return",
    "  else: collision! probe quadratic offset",
  ],
};

export function computeHash(key, tableSize, hashMode, a = 3, b = 5, p = 31) {
  const k = Math.abs(Math.round(Number(key) || 0));
  if (hashMode === "universal") {
    return ((a * k + b) % p) % tableSize;
  }
  return k % tableSize;
}

export function hashInsertSteps(state, key, options) {
  const { strategy, tableSize, hashMode, a, b, p } = options;
  const steps = [];
  const idx0 = computeHash(key, tableSize, hashMode, a, b, p);

  if (strategy === "chaining") {
    const buckets = state.buckets.map((bk) => [...bk]);
    const hadCollision = buckets[idx0].length > 0;
    steps.push({
      buckets,
      slots: state.slots,
      activeIndex: idx0,
      collisionIndex: hadCollision ? idx0 : -1,
      line: 0,
      message: `hash(${key}) = ${idx0} ${hadCollision ? "(Collision -> chain in bucket)" : "(Bucket empty)"}`,
      stats: {
        "Hash Index": idx0,
        Collisions: state.collisions + (hadCollision ? 1 : 0),
        Items: state.count,
      },
    });
    if (!buckets[idx0].includes(key)) {
      buckets[idx0].push(key);
    }
    const newCount = buckets.reduce((acc, bk) => acc + bk.length, 0);
    const newCollisions = state.collisions + (hadCollision ? 1 : 0);
    steps.push({
      buckets,
      slots: state.slots,
      placedIndex: idx0,
      line: 1,
      message: `Inserted ${key} into bucket[${idx0}] (chain length = ${buckets[idx0].length}).`,
      stats: {
        "Hash Index": idx0,
        Collisions: newCollisions,
        Items: newCount,
      },
    });
    return {
      steps,
      nextState: { buckets, slots: state.slots, count: newCount, collisions: newCollisions },
    };
  }

  // Open Addressing (linear or quadratic)
  const slots = [...state.slots];
  let collisions = state.collisions;

  for (let step = 0; step < tableSize; step++) {
    const offset = strategy === "quadratic" ? step * step : step;
    const probeIdx = (idx0 + offset) % tableSize;

    if (slots[probeIdx] === null) {
      slots[probeIdx] = key;
      const newCount = slots.filter((x) => x !== null).length;
      steps.push({
        buckets: state.buckets,
        slots: [...slots],
        placedIndex: probeIdx,
        line: 3,
        message: `Placed ${key} at slot[${probeIdx}] (probes = ${step + 1}).`,
        stats: { "Hash Index": probeIdx, Collisions: collisions, Items: newCount },
      });
      return {
        steps,
        nextState: { buckets: state.buckets, slots, count: newCount, collisions },
      };
    } else {
      collisions++;
      steps.push({
        buckets: state.buckets,
        slots: [...slots],
        collisionIndex: probeIdx,
        line: 4,
        message: `Collision at slot[${probeIdx}] (occupied by ${slots[probeIdx]}) -> probe next!`,
        stats: { "Hash Index": probeIdx, Collisions: collisions, Items: state.count },
      });
    }
  }

  steps.push({
    buckets: state.buckets,
    slots,
    line: 4,
    message: `Hash table is FULL — could not insert ${key}.`,
    stats: { "Hash Index": "-", Collisions: collisions, Items: state.count },
  });
  return { steps, nextState: { ...state, collisions } };
}
