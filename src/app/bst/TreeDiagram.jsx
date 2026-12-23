import { useEffect, useRef } from "react";

// In-order ranks give each key its own column, even in a skewed tree.
export default function TreeDiagram({ step }) {
  const viewport = useRef(null);
  useEffect(() => {
    const box = viewport.current;
    const focus = box?.querySelector("[data-focus]");
    if (!focus) return;
    const node = focus.getBoundingClientRect();
    const frame = box.getBoundingClientRect();
    box.scrollLeft += node.left - frame.left + (node.width - frame.width) / 2;
    box.scrollTop += node.top - frame.top + (node.height - frame.height) / 2;
  }, [step]);

  const nodes = [...step.nodes];
  const edges = [...step.edges];
  if (!nodes.length) {
    return <p className="py-16 text-center">Empty tree. Insert a key to create the root.</p>;
  }

  const search = step.search;
  if (search?.missing) {
    nodes.push({ id: "empty", label: "∅", colorType: "missing" });
    edges.push({ fromId: search.current, toId: "empty", active: true });
  }

  const depth = new Map([[nodes[0].id, 0]]);
  for (const edge of edges) {
    depth.set(edge.toId, depth.get(edge.fromId) + 1);
  }
  const key = node => node.id === "empty" ? search.target : Number(node.label);
  const width = Math.max(480, nodes.length * 52 + 36);
  const height = 84 + Math.max(...depth.values()) * 86;
  const points = new Map();
  nodes.sort((a, b) => key(a) - key(b)).forEach((node, i) => {
    points.set(node.id, {
      x: nodes.length === 1 ? width / 2 : 42 + i * (width - 84) / (nodes.length - 1),
      y: 42 + depth.get(node.id) * 86,
    });
  });

  return (
    <div ref={viewport} className="overflow-auto rounded-xl bg-[var(--base)]" style={{ maxHeight: 480 }}>
      <svg role="img" aria-label={`Binary search tree. Root ${step.nodes[0].label}. ${step.message}`}
        viewBox={`0 0 ${width} ${height}`} className="bst-diagram mx-auto block w-full"
        style={{ minWidth: width * 0.72, maxWidth: width * 1.35, maxHeight: height <= 256 && width <= 600 ? "clamp(205px, 100dvh - 334px, 340px)" : undefined }}>
        {edges.map(({ fromId, toId, active }) => {
          const a = points.get(fromId);
          const b = points.get(toId);
          return (
            <line key={toId} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={active ? "var(--gold)" : "var(--accent)"}
              strokeWidth={active ? 4 : 2} opacity={active ? 1 : 0.65}
              strokeDasharray={toId === "empty" ? "6 4" : undefined} />
          );
        })}
        {nodes.map(({ id, label, colorType }) => {
          const { x, y } = points.get(id);
          const current = id === search?.current && !search.missing;
          const color = {
            active: "var(--gold)", found: "#10b981", successor: "#d946ef", missing: "#f43f5e",
          }[colorType] || "var(--accent)";
          return (
            <g key={id} data-focus={id === (search?.missing ? "empty" : search?.current ?? step.nodes[0].id) || undefined} transform={`translate(${x},${y})`}>
              {current && <circle r="30" fill="none" stroke={color} strokeWidth="2" />}
              <circle r="24" fill={current ? color : "var(--surface)"} stroke={color} strokeWidth="2.5" />
              <text textAnchor="middle" dy=".35em" fontWeight="700"
                fontSize={Math.min(17, 66 / label.length)}
                fill={current ? (colorType === "found" ? "#06281b" : "var(--base)") : "var(--ink)"}>
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
