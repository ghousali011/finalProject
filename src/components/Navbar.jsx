"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Home, Sun, Moon } from "lucide-react";

const NAV_ITEMS = [
  { href: "/sorting", label: "Sorting & Search", badge: "Core" },
  { href: "/linear", label: "Lists, Stack & Queue", badge: "Core" },
  { href: "/bst", label: "BST", badge: "Core" },
  { href: "/complexity", label: "Big-O & Recursion" },
  { href: "/selection", label: "k-Select" },
  { href: "/hashing", label: "Hashing" },
  { href: "/rb-tree", label: "RB-Tree" },
  { href: "/graphs", label: "Graphs" },
  { href: "/mst", label: "MST" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("dsa-theme") : null;
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("dsa-theme", next);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-400/20 bg-[#040817]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-white transition hover:opacity-95"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.28)]">
            <Sparkles className="h-4 w-4 text-cyan-300" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wide text-white">
              DSA <span className="text-cyan-300">3D</span> Visualizer
            </div>
            <div className="text-[11px] text-slate-400">
              CSC 200 Interactive Lab • UET Lahore
            </div>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex flex-wrap items-center gap-1.5">
            <Link
              href="/"
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                pathname === "/"
                  ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.22)]"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              Hub
            </Link>
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.24)]"
                      : "border border-transparent text-slate-300 hover:border-slate-700/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-semibold uppercase text-emerald-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Light / Dark Theme Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light or Dark Theme"
            className="flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-300" />
                <span>Light Theme</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-sky-700" />
                <span>Dark Theme</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
