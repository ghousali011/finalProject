"use client";

import { motion } from "framer-motion";

function cellStyle(role) {
  switch (role) {
    case "swapping":
      return "border-pink-400 bg-pink-500/25 text-white shadow-[0_0_16px_rgba(236,72,153,0.35)]";
    case "comparing":
      return "border-amber-400 bg-amber-500/25 text-white shadow-[0_0_16px_rgba(245,158,11,0.3)]";
    case "pivot":
      return "border-purple-400 bg-purple-500/25 text-white shadow-[0_0_16px_rgba(168,85,247,0.3)]";
    case "sorted":
      return "border-emerald-400 bg-emerald-500/25 text-white shadow-[0_0_14px_rgba(16,185,129,0.25)]";
    case "discarded":
      return "border-slate-700/60 bg-slate-900/40 text-slate-500 opacity-45";
    default:
      return "border-cyan-400/45 bg-sky-500/15 text-white";
  }
}

/**
 * Renders one array as clean boxes showing data inside and index numbers below,
 * plus any active pointer tags (low, mid, high, pivot, i, j, k) above.
 */
export function ArrayBoxesRow({
  title,
  array = [],
  comparing = [],
  swapping = [],
  sorted = [],
  pivot = -1,
  discarded = [],
  pointers = {},
}) {
  return (
    <div className="array-row rounded-xl border border-cyan-500/20 bg-slate-950/65 p-3">
      {title && (
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
          {title}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {array.map((val, idx) => {
          let role = "default";
          if (discarded.includes(idx)) role = "discarded";
          if (sorted.includes(idx)) role = "sorted";
          if (pivot === idx) role = "pivot";
          if (comparing.includes(idx)) role = "comparing";
          if (swapping.includes(idx)) role = "swapping";

          const ptrTags = Object.entries(pointers || {})
            .filter(([, pIdx]) => pIdx === idx)
            .map(([name]) => name.toUpperCase());

          return (
            <div key={idx} className="flex flex-col items-center">
              {/* Pointer badges above */}
              <div className="mb-1 flex min-h-[16px] items-center justify-center">
                {ptrTags.length > 0 && (
                  <span className="rounded bg-purple-500/30 px-1.5 py-0.5 font-mono text-[9px] font-bold text-purple-200">
                    {ptrTags.join("/")}
                  </span>
                )}
              </div>

              {/* Box with Value */}
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={`flex h-12 min-w-[46px] items-center justify-center rounded-xl border-2 px-2.5 font-mono text-sm font-bold ${cellStyle(
                  role
                )}`}
              >
                {val === null || val === undefined ? "—" : val}
              </motion.div>

              {/* Index number below */}
              <span className="mt-1 font-mono text-[10px] text-slate-400">[{idx}]</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Renders all secondary/auxiliary arrays and buckets created in the same frame
 * (Merge Left/Right subarrays, Counting Sort Count & Output, Radix/Bucket Buckets & Output).
 */
export function AuxArraysPanel({ auxData }) {
  if (!auxData) return null;

  if (auxData.type === "arrays") {
    return (
      <div className="space-y-2.5">
        {auxData.arrays.map((sub, idx) => (
          <ArrayBoxesRow
            key={idx}
            title={sub.title}
            array={sub.items}
            comparing={sub.comparing || []}
            swapping={sub.swapping || []}
            sorted={sub.sorted || []}
            pointers={sub.pointers || {}}
          />
        ))}
      </div>
    );
  }

  if (auxData.type === "radix") {
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-cyan-500/25 bg-slate-950/75 p-3">
          <div className="mb-2 text-xs font-semibold text-cyan-300">{auxData.label}</div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {auxData.buckets.map((bucket, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-2 text-[11px] ${
                  auxData.activeBucket === idx
                    ? "border-amber-400 bg-amber-500/20"
                    : "border-slate-700 bg-slate-900/90"
                }`}
              >
                <div className="font-mono text-[10px] text-slate-400">Digit [{idx}]</div>
                <div className="mt-0.5 font-mono font-semibold text-cyan-200">
                  {bucket.length > 0 ? bucket.join(", ") : "—"}
                </div>
              </div>
            ))}
          </div>
        </div>
        <ArrayBoxesRow
          title="Pass Output Array"
          array={auxData.passOutput}
          swapping={auxData.writtenOut || []}
        />
      </div>
    );
  }

  if (auxData.type === "buckets_and_output") {
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-cyan-500/25 bg-slate-950/75 p-3">
          <div className="mb-2 text-xs font-semibold text-cyan-300">{auxData.label}</div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {auxData.buckets.map((bucket, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-2 text-[11px] ${
                  auxData.activeBucket === idx
                    ? "border-amber-400 bg-amber-500/20"
                    : "border-slate-700 bg-slate-900/90"
                }`}
              >
                <div className="font-mono text-[10px] text-slate-400">Bucket [{idx}]</div>
                <div className="mt-0.5 font-mono font-semibold text-cyan-200">
                  {bucket.length > 0 ? bucket.join(", ") : "—"}
                </div>
              </div>
            ))}
          </div>
        </div>
        <ArrayBoxesRow
          title="Output Array (Concatenated Result)"
          array={auxData.output}
          swapping={auxData.writtenOut || []}
          sorted={auxData.outDone ? auxData.output.map((_, i) => i) : []}
        />
      </div>
    );
  }

  return null;
}
