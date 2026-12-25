// Both renderers use the same slots, including a separate work area for loose nodes.
export function linearLayout(blocks, mode, looseId) {
  const stack = mode === "stack";
  const width = stack ? 420 : Math.max(440, blocks.length * 154);
  const height = stack ? Math.max(260, blocks.length * 88 + 24) : 254;
  const points = blocks.map(({ id }, i) => {
    const loose = id === looseId;
    return stack
      ? { x: loose ? 320 : 150, y: height - 56 - i * 88 }
      : { x: width / 2 + (i - (blocks.length - 1) / 2) * 154, y: loose ? 56 : 184 };
  });
  const links = [];
  blocks.forEach((node, i) => {
    for (const field of ["next", "prev"]) {
      if (node[field]) links.push({ from: i, to: blocks.findIndex(b => b.id === node[field]), field });
    }
  });
  return { width, height, points, links };
}
