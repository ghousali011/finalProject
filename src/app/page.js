"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import HeroCore3D from "@/components/three/HeroCore3D";
import {
  BarChart3,
  Link2,
  GitFork,
  TrendingUp,
  Crosshair,
  Hash,
  GitBranch,
  Share2,
  Network,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const MODULES = [
  {
    href: "/sorting",
    title: "Sorting & Searching",
    tag: "Core Module 1",
    core: true,
    icon: BarChart3,
    description:
      "3D animated pillars for Bubble, Selection, Insertion, Merge, Hybrid Merge, Quick, Heap, Shell, Counting, Radix & Bucket Sort plus Linear & Binary Search.",
  },
  {
    href: "/linear",
    title: "Linked Lists, Stack & Queue",
    tag: "Core Module 2",
    core: true,
    icon: Link2,
    description:
      "3D memory capsules showing live next/prev pointer rewiring for Singly & Doubly Linked Lists, plus Array and Linked-List Stack & Queue.",
  },
  {
    href: "/bst",
    title: "Binary Search Trees (BST)",
    tag: "Core Module 3",
    core: true,
    icon: GitFork,
    description:
      "Interactive 3D tree canvas with Insert, Search, Delete (0, 1, 2 children), Min/Max, Successor/Predecessor, and In/Pre/Post-Order traversals.",
  },
  {
    href: "/complexity",
    title: "Asymptotic & Recursion Tree",
    tag: "Course Module 4",
    core: false,
    icon: TrendingUp,
    description:
      "Interactive Big-O growth comparator (O(1) to O(n²)) and animated MergeSort recursion tree with live call-stack frames.",
  },
  {
    href: "/selection",
    title: "Order Statistics (k-Select)",
    tag: "Course Module 5",
    core: false,
    icon: Crosshair,
    description:
      "3D step-by-step QuickSelect partitioning and deterministic Median-of-Medians (groups of 5) pivot selection.",
  },
  {
    href: "/hashing",
    title: "Hashing & Hash Tables",
    tag: "Course Module 6",
    core: false,
    icon: Hash,
    description:
      "Modular & Universal Hashing h(a,b)(x) with Chaining (linked buckets) and Open Addressing (Linear/Quadratic probing) plus live load factor.",
  },
  {
    href: "/rb-tree",
    title: "Red-Black Trees",
    tag: "Course Module 7",
    core: false,
    icon: GitBranch,
    description:
      "3D self-balancing Crimson/Obsidian nodes showing Left/Right rotations, Uncle-Red recoloring, Triangle/Line cases, and RB-Delete fixup.",
  },
  {
    href: "/graphs",
    title: "Graphs, BFS, DFS & Topo Sort",
    tag: "Course Module 8",
    core: false,
    icon: Share2,
    description:
      "Interactive 3D graph canvas synced with Adjacency Matrix & List, running DFS (discovery/finish times, edge types, Topological Sort) & BFS (shortest path, Bipartite check).",
  },
  {
    href: "/mst",
    title: "Minimum Spanning Trees",
    tag: "Course Module 9",
    core: false,
    icon: Network,
    description:
      "3D weighted graph animating Prim's algorithm (cut & key updates) and Kruskal's algorithm with live Union-Find (Disjoint-Set) cycle detection.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8">
      {/* Hero Banner */}
      <section className="cyber-panel-bright relative overflow-hidden rounded-3xl p-6 md:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-4 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>CSC 200 · Interactive lab</span>
            </div>

            <h1 className="neon-text-cyan text-3xl font-extrabold tracking-tight text-white md:text-5xl">
              Explore algorithms{" "}
              <span className="highlight">
                in 3D
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">
              Step through a sort, rotate a tree or trace a graph. Follow the code as each data structure changes.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/sorting"
                className="launch inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Launch Sorting 3D
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/bst"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-slate-900/70 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
              >
                Explore 3D Trees
              </Link>
              <Link
                href="/graphs"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-slate-900/70 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-white"
              >
                Explore 3D Graphs
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl border border-cyan-400/20 bg-slate-950/50 p-2">
              <HeroCore3D />
              <div className="pointer-events-none absolute bottom-3 left-4 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[11px] text-cyan-300/90">
                Interactive Three.js WebGL Stage
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Module Cards Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-white">
            Course modules
          </h2>
          <span className="text-xs text-slate-400">
            9 interactive lessons
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={mod.href}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.3 }}
              >
                <Link
                  href={mod.href}
                  className="course cyber-panel group flex h-full flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-1"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-slate-950/60 text-cyan-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          mod.core
                            ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                            : "border border-slate-600 bg-slate-900/70 text-slate-300"
                        }`}
                      >
                        {mod.tag}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-200">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {mod.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                    <span>Open Visualizer</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
