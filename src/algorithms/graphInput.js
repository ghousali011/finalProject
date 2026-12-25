export function parseGraph(vertexText, edgeText, { weighted = true, directed = false } = {}) {
  const ids = vertexText.trim().split(/[\s,]+/);
  const vertices = new Set(ids);
  if (ids.length < 2 || ids.length > 12 || ids.some(id => !/^[A-Za-z0-9]{1,4}$/.test(id))) {
    throw new Error("Use 2–12 vertices with 1–4 letters or digits per label.");
  }
  if (vertices.size !== ids.length) throw new Error("Each vertex needs a unique label.");

  const neighbors = new Map(ids.map(id => [id, new Set()]));
  const edges = [];
  for (const [index, line] of edgeText.split(/\n|;/).entries()) {
    if (!line.trim()) continue;
    const [from, to, raw, ...extra] = line.trim().split(/[\s,]+/);
    const prefix = `Edge ${index + 1}:`;
    if (!weighted && (!to || raw !== undefined)) {
      throw new Error(`${prefix} enter two vertex labels, for example A B.`);
    }
    if (weighted && (!raw || extra.length || !/^[+-]?\d+$/.test(raw) || Math.abs(Number(raw)) > 9999)) {
      throw new Error(`${prefix} enter two labels and an integer weight from -9999 to 9999.`);
    }
    if (!vertices.has(from) || !vertices.has(to)) throw new Error(`${prefix} both labels must be in the vertex list.`);
    if (from === to) throw new Error(`${prefix} choose two different vertices.`);
    if (neighbors.get(from).has(to)) throw new Error(`${prefix} ${from} and ${to} are already connected directly.`);
    neighbors.get(from).add(to);
    if (!directed) neighbors.get(to).add(from);
    edges.push(weighted ? { from, to, weight: Number(raw) } : { from, to });
  }

  if (weighted) {
    // An MST must reach every vertex, regardless of Prim's starting point.
    const reached = new Set([ids[0]]);
    for (const id of reached) {
      for (const next of neighbors.get(id)) reached.add(next);
    }
    if (reached.size !== ids.length) {
      const missing = ids.filter(id => !reached.has(id));
      throw new Error(`Connect these vertices to the component containing ${ids[0]}: ${missing.join(", ")}.`);
    }
  }

  const nodes = ids.map((id, i) => {
    const angle = 2 * Math.PI * i / ids.length;
    return { id, label: id, x: -4.3 * Math.cos(angle), y: 3 * Math.sin(angle), z: 0 };
  });
  return { nodes, edges, directed };
}
