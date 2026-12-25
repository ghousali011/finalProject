"use client";

import Link from "next/link";
import { useState } from "react";
import { Layers, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import PlaybackBar from "./PlaybackBar";
import PseudocodePanel from "./PseudocodePanel";
import TelemetryCard from "./TelemetryCard";

export default function ModuleLayout({
  title,
  subtitle,
  badge = "Interactive 3D",
  controls,
  stage,
  player,
  pseudocodeTitle,
  pseudocodeLines = [],
  complexity = {},
  extraTelemetry = [],
}) {
  const [inspect, setInspect] = useState(false);
  const hasCode = pseudocodeLines.length > 0;
  return (
    <div className="lesson relative z-10 mx-auto max-w-[1440px] space-y-4 px-4 py-5">
      <div className="crumb"><Link href="/">Learn DSA</Link><ChevronRight size={15}/><span>{title}</span></div>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <div className="lesson-title flex flex-wrap items-center gap-2.5">
            <Layers size={38}/>
            <h1 className="neon-text-cyan text-2xl font-bold tracking-tight text-white">
              {title}
            </h1>
            <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
              {badge}
            </span>
          </div>
          {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
        </div>
      </motion.div>

      {/* Top Controls Bar */}
      {controls && <div className="settings cyber-panel rounded-2xl p-4">{controls}</div>}

      {/* Main 3D / Visual Stage + Right Telemetry/Pseudocode Deck */}
      <div className="workspace">
        <div className="visual-column space-y-4 min-w-0">
          <div className="stage cyber-panel-bright relative overflow-auto rounded-2xl p-3">
            {stage}
          </div>
          {player && <PlaybackBar player={player} />}
        </div>

        <div className="inspector cyber-panel">
          {hasCode && (
            <div className="switcher">
              <button aria-pressed={!inspect} onClick={() => setInspect(false)}>Pseudocode</button>
              <button aria-pressed={inspect} onClick={() => setInspect(true)}>Inspector</button>
            </div>
          )}
          {hasCode && !inspect ? (
            <PseudocodePanel title={pseudocodeTitle} lines={pseudocodeLines}
              activeLine={player?.currentStep?.line ?? -1} />
          ) : (
            <TelemetryCard
              complexity={complexity}
              stats={player?.currentStep?.stats || {}}
              extra={extraTelemetry}
            />
          )}
        </div>
      </div>
    </div>
  );
}
