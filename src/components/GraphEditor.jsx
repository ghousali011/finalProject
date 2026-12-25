import { useRef, useState } from "react";
import { parseGraph } from "@/algorithms/graphInput";

export default function GraphEditor({ graph, onApply, example, weighted = false, requireDirected = false }) {
  const dialog = useRef(null);
  const [error, setError] = useState("");

  function apply(next) {
    onApply(next);
    dialog.current.close();
  }

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const next = parseGraph(data.get("vertices"), data.get("edges"), {
        weighted, directed: requireDirected || data.has("directed"),
      });
      if (next.nodes.length === graph.nodes.length && next.nodes.every((n, i) => n.id === graph.nodes[i].id)) {
        next.nodes = graph.nodes;
      }
      apply(next);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <button className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-[#fff]"
        onClick={() => {
          setError("");
          dialog.current.querySelector("form").reset();
          dialog.current.showModal();
        }}>
        Edit graph
      </button>
      <dialog ref={dialog} aria-labelledby="graph-heading"
        className="m-auto w-[min(94vw,480px)] rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] p-5 text-[var(--ink)] backdrop:bg-black/60">
        <form className="grid gap-3 text-sm" onSubmit={submit}>
          <h2 id="graph-heading" className="text-xl font-bold">{weighted ? "Edit weighted graph" : "Edit traversal graph"}</h2>
          <label htmlFor="vertices">Vertices in display order</label>
          <input id="vertices" name="vertices" required autoComplete="off"
            className="min-w-0 rounded-lg border border-[var(--stroke)] bg-[var(--base)] p-2 font-mono"
            defaultValue={graph.nodes.map(node => node.id).join(", ")} />
          <p className="text-xs text-[var(--muted)]">Enter 2–12 unique labels, each up to four letters or digits.</p>
          {!weighted && (
            <label className="flex items-center gap-2">
              <input type="checkbox" name="directed" defaultChecked={graph.directed} disabled={requireDirected} />
              Directed edges {requireDirected && "(required for topological sort)"}
            </label>
          )}
          <label htmlFor="edges">{weighted ? "Undirected edges" : "Edges"}</label>
          <p className="text-xs text-[var(--muted)]">{weighted ? "One edge per line. For example, A B 4 connects A and B with weight 4. Use integer weights and connect all vertices." : "One pair per line. A B goes from A to B. Leave blank for isolated vertices."}</p>
          <textarea id="edges" name="edges" required={weighted} rows={7} spellCheck={false}
            className="min-w-0 rounded-lg border border-[var(--stroke)] bg-[var(--base)] p-2 font-mono"
            defaultValue={graph.edges.map(e => [e.from, e.to, e.weight].filter(v => v !== undefined).join(" ")).join("\n")} />
          {error && <p role="alert" className="text-rose-300">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="mr-auto text-[var(--accent)]" onClick={() => apply(example)}>Restore example</button>
            <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
            <button className="rounded-lg bg-indigo-600 px-3 py-2 text-[#fff]">Apply graph</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
