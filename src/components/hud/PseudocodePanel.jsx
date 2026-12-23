"use client";

import { Code2 } from "lucide-react";

export default function PseudocodePanel({ title = "Algorithm Pseudocode", lines = [], activeLine = -1 }) {
  return (
    <div className="cyber-panel rounded-2xl p-4">
      <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
        <Code2 className="h-4 w-4" />
        <span>{title}</span>
      </div>

      <div className="space-y-1 font-mono text-xs">
        {lines.map((lineText, idx) => {
          const isActive = idx === activeLine;
          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 rounded-lg px-2.5 py-1 transition-all duration-150 ${
                isActive
                  ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                  : "border border-transparent text-slate-400"
              }`}
            >
              <span className="w-4 shrink-0 select-none text-right text-[10px] text-slate-500">
                {idx + 1}
              </span>
              <span className="whitespace-pre-wrap break-words">{lineText}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
