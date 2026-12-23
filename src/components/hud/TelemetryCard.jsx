"use client";

import { Activity } from "lucide-react";

export default function TelemetryCard({ complexity = {}, stats = {}, extra = [] }) {
  const statEntries = Object.entries(stats || {});

  return (
    <div className="cyber-panel rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
        <Activity className="h-4 w-4" />
        <span>Live Complexity & Telemetry</span>
      </div>

      {/* Big-O Complexity Badges */}
      {(complexity.best || complexity.average || complexity.worst || complexity.space) && (
        <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
          {complexity.best && (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5">
              <div className="text-[10px] font-semibold uppercase text-emerald-300">Best Time</div>
              <div className="font-mono font-semibold text-emerald-200">{complexity.best}</div>
            </div>
          )}
          {complexity.average && (
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1.5">
              <div className="text-[10px] font-semibold uppercase text-cyan-300">Average</div>
              <div className="font-mono font-semibold text-cyan-200">{complexity.average}</div>
            </div>
          )}
          {complexity.worst && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5">
              <div className="text-[10px] font-semibold uppercase text-amber-300">Worst Time</div>
              <div className="font-mono font-semibold text-amber-200">{complexity.worst}</div>
            </div>
          )}
          {complexity.space && (
            <div className="rounded-xl border border-fuchsia-500/25 bg-fuchsia-500/10 px-2.5 py-1.5">
              <div className="text-[10px] font-semibold uppercase text-fuchsia-300">Aux Space</div>
              <div className="font-mono font-semibold text-fuchsia-200">{complexity.space}</div>
            </div>
          )}
        </div>
      )}

      {/* Live Execution Counters */}
      {statEntries.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {statEntries.map(([label, val]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-700/70 bg-slate-950/60 px-2.5 py-2"
            >
              <div className="text-[10px] uppercase tracking-wide text-slate-400">
                {label}
              </div>
              <div className="font-mono text-base font-bold text-white">{val}</div>
            </div>
          ))}
        </div>
      )}

      {extra.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-2.5 text-xs text-slate-300">
          {extra.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2">
              <span className="text-slate-400">{item.label}</span>
              <span className="font-mono font-semibold text-cyan-200">{item.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
