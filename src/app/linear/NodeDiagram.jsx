import { useEffect, useRef } from "react";
import { linearLayout } from "@/components/linearLayout";

export default function NodeDiagram({ step, mode }) {
  const { blocks, pointers, looseId, activeIds, deletingId, newId } = step;
  const { width, height, points, links } = linearLayout(blocks, mode, looseId);
  const stack = mode === "stack";
  const double = mode === "doubly";
  const viewport = useRef(null);
  useEffect(() => {
    const box = viewport.current;
    const focus = box.querySelector("[data-focus]");
    if (!focus) return;
    const node = focus.getBoundingClientRect();
    const frame = box.getBoundingClientRect();
    box.scrollLeft += node.left - frame.left + (node.width - frame.width) / 2;
    box.scrollTop += node.top - frame.top + (node.height - frame.height) / 2;
  }, [step]);

  return (
    <div ref={viewport} className="node-diagram min-h-40 flex-1 overflow-auto rounded-xl bg-[var(--base)]">
      <svg role="img" aria-label={step.message} viewBox={`0 0 ${width} ${height}`}
        className="mx-auto h-full w-full" style={{ minWidth: width * 0.72, minHeight: height * 0.68 }}>
        <defs>
          {["next", "prev"].map(field => (
            <marker key={field} id={field} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0 0L7 3.5L0 7Z" fill={field === "next" ? "var(--accent)" : "var(--gold)"} />
            </marker>
          ))}
        </defs>
        {!blocks.length && <text x="50%" y="50%" fill="var(--muted)" textAnchor="middle">Empty · NULL</text>}
        {links.map(({ from, to, field }) => {
          const a = points[from], b = points[to];
          const prev = field === "prev";
          const offset = double && a.y === b.y ? (prev ? 10 : -10) : 0;
          const diagonal = a.x !== b.x && a.y !== b.y;
          const dx = Math.sign(b.x - a.x) * (diagonal ? 34 : 54);
          const dy = Math.sign(b.y - a.y) * 24;
          const shift = diagonal ? (prev ? -9 : 9) : 0;
          return (
            <line key={from + field} x1={a.x + dx + shift} x2={b.x - dx + shift}
              y1={a.y + offset + dy} y2={b.y + offset - dy}
              stroke={prev ? "var(--gold)" : "var(--accent)"} strokeWidth="2.6"
              markerEnd={`url(#${field})`} />
          );
        })}
        {blocks.map(({ id, value, next, prev }, i) => {
          const { x, y } = points[i];
          const color = deletingId === id ? "#f43f5e" : newId === id ? "#10b981" :
            activeIds.includes(id) ? "var(--gold)" : "var(--accent)";
          const labels = Object.keys(pointers).filter(k => pointers[k] === id);
          if (id === looseId) labels.push(id === newId ? "new" : "old");
          return (
            <g key={id} data-focus={activeIds.includes(id) || undefined} transform={`translate(${x},${y})`} textAnchor="middle" fill="var(--ink)">
              <rect x="-52" y="-22" width="104" height="44" rx="10" stroke={color} strokeWidth="2.5" fill="var(--surface)" />
              <text y="6" fontSize="19" fontWeight="700">{value}</text>
              <text x={stack ? -98 : 0} y={stack ? 4 : -32} fontSize="12" fontWeight="700">{labels.join(" · ").toUpperCase()}</text>
              {!stack && <text y="42" fontSize="12" fill="var(--muted)">
                {double && !prev ? "prev ∅  " : ""}{!next ? "next ∅" : ""}
              </text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
