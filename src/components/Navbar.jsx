"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Boxes, House, ChartColumn, Crosshair, ChartSpline, Link2, Hash, GitFork, Network, Share2, Workflow, PanelLeftClose, PanelLeftOpen, Sun, Moon, Menu, X } from "lucide-react";

const groups = [
  ["Algorithms", [
    ["/sorting", "Sorting & Search", ChartColumn],
    ["/selection", "Order Statistics", Crosshair],
    ["/complexity", "Big-O & Recursion", ChartSpline],
  ]],
  ["Data structures", [
    ["/linear", "Lists, Stack & Queue", Link2],
    ["/hashing", "Hash Tables", Hash],
    ["/bst", "Binary Search Trees", GitFork],
    ["/rb-tree", "Red-Black Trees", Network],
  ]],
  ["Graphs", [
    ["/graphs", "Graph Traversal", Share2],
    ["/mst", "Spanning Trees", Workflow],
  ]],
];

export default function Navbar() {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const toggleLabel = compact ? "Expand sidebar" : "Collapse sidebar";
  const [light, setLight] = useState(false);

  useEffect(() => {
    try { setCompact(localStorage.getItem("dsa-compact") === "true"); } catch {}
    setLight(document.documentElement.dataset.theme === "light");
  }, []);
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    // Three.js stages listen for window resize when their available width changes.
    window.dispatchEvent(new Event("resize"));
  }, [compact]);

  function toggleSidebar() {
    setCompact(!compact);
    try { localStorage.setItem("dsa-compact", String(!compact)); } catch { /* Session only */ }
  }

  function toggleTheme() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setLight(!light);
    try { localStorage.setItem("dsa-theme", theme); } catch { /* Session only */ }
  }

  function item([href, label, Icon]) {
    return (
      <Link key={href} href={href} title={label} aria-label={label} aria-current={path === href ? "page" : undefined}
        onClick={() => setOpen(false)}>
        <Icon size={17} /><span>{label}</span>
      </Link>
    );
  }

  return (
    <aside className="rail" data-compact={compact} onKeyDown={e => {
      if (open && e.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-toggle").focus();
      }
    }}>
      <Link href="/" aria-label="AlgoStudio home" className="brand" onClick={() => setOpen(false)}>
        <Boxes size={34} /><div>Algo<span>Studio</span><small>DSA Visualizer</small></div>
      </Link>
      <button className="rail-toggle" title={toggleLabel} aria-label={toggleLabel}
        aria-controls="modules" aria-expanded={!compact} onClick={toggleSidebar}>
        {compact ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}
      </button>
      <button className="theme" title={light ? "Dark mode" : "Light mode"} onClick={toggleTheme}>
        {light ? <Moon size={18}/> : <Sun size={18}/>}
        <span>{light ? "Dark" : "Light"} mode</span>
      </button>
      <button id="menu-toggle" aria-label="Toggle navigation" aria-expanded={open}
        aria-controls="modules" onClick={() => setOpen(!open)}>
        {open ? <X/> : <Menu/>}
      </button>
      <nav id="modules" aria-label="Course" className={open ? "expanded" : ""}>
        {item(["/", "Home", House])}
        {groups.map(([label, links]) => (
          <div key={label}>
            <label className="module-picker">
              <span>{label}</span>
              <select value={links.some(([href]) => href === path) ? path : ""}
                onChange={event => {
                  setOpen(false);
                  router.push(event.target.value);
                }}>
                <option disabled value="">Choose module</option>
                {links.map(([href, name]) => <option key={href} value={href}>{name}</option>)}
              </select>
            </label>
            <div className="module-icons">{links.map(item)}</div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
