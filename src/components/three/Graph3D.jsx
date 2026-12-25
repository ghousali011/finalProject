"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { makeTextSprite, clearGroup } from "./threeHelpers";

/**
 * Interactive 3D Weighted/Directed Graph Canvas for BFS, DFS, TopoSort, Bipartite, Prim, & Kruskal.
 * nodes: [{ id, label, x, y, z, state: 'unvisited'|'frontier'|'visited'|'colorA'|'colorB'|'mst', subLabel? }]
 * edges: [{ from, to, weight?, directed?, state: 'default'|'active'|'mst'|'rejected'|'back' }]
 */
export default function Graph3D({
  nodes = [],
  edges = [],
  heightClass = "h-[410px]",
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ nodes, edges });
  stateRef.current = { nodes, edges };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 410;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 13.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xdbeafe, 1.35));
    const light1 = new THREE.DirectionalLight(0x38bdf8, 2.1);
    light1.position.set(6, 10, 8);
    scene.add(light1);
    const light2 = new THREE.PointLight(0x10b981, 8, 25);
    light2.position.set(-7, -3, 5);
    scene.add(light2);

    const grid = new THREE.GridHelper(22, 22, 0x22d3ee, 0x1e293b);
    grid.position.y = -4.2;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);

    let lastSig = "";
    let frameId = null;
    const clock = new THREE.Clock();

    function nodePalette(state) {
      switch (state) {
        case "frontier":
          return { c: 0xf59e0b, e: 0xb45309 };
        case "visited":
        case "mst":
          return { c: 0x10b981, e: 0x047857 };
        case "colorA":
          return { c: 0xec4899, e: 0x9d174d };
        case "colorB":
          return { c: 0x22d3ee, e: 0x0284c7 };
        case "conflict":
          return { c: 0xef4444, e: 0x991b1b };
        default:
          return { c: 0x3b82f6, e: 0x1d4ed8 };
      }
    }

    function edgeColor(state) {
      switch (state) {
        case "active":
          return 0xf59e0b;
        case "mst":
        case "tree":
          return 0x10b981;
        case "rejected":
        case "back":
          return 0xef4444;
        default:
          return 0x475569;
      }
    }

    function rebuild() {
      clearGroup(group);
      const { nodes: nList, edges: eList } = stateRef.current;
      const posMap = new Map();
      nList.forEach((n) => posMap.set(n.id, new THREE.Vector3(n.x, n.y, n.z || 0)));

      // Edges
      eList.forEach((e) => {
        const a = posMap.get(e.from);
        const b = posMap.get(e.to);
        if (!a || !b) return;

        const dir = new THREE.Vector3().subVectors(b, a);
        const len = dir.length();
        if (len < 0.2) return;
        const unit = dir.clone().normalize();
        const col = edgeColor(e.state);
        const radius = e.state === "mst" || e.state === "active" || e.state === "tree" ? 0.07 : 0.032;

        const cylLen = e.directed ? Math.max(0.1, len - 0.72) : len;
        const cylGeo = new THREE.CylinderGeometry(radius, radius, cylLen, 10);
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: e.state === "default" ? 0.2 : 0.85,
          transparent: e.state === "rejected",
          opacity: e.state === "rejected" ? 0.35 : 1,
        });
        const cyl = new THREE.Mesh(cylGeo, mat);
        cyl.position.copy(a).addScaledVector(unit, cylLen / 2);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
        group.add(cyl);

        if (e.directed) {
          const coneGeo = new THREE.ConeGeometry(0.16, 0.38, 12);
          const cone = new THREE.Mesh(coneGeo, mat);
          cone.position.copy(a).addScaledVector(unit, len - 0.56);
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
          group.add(cone);
        }

        if (e.weight !== undefined && e.weight !== null) {
          const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
          const wSprite = makeTextSprite(e.weight, {
            fontSize: 34,
            textColor: e.state === "mst" ? "#a7f3d0" : "#fde68a",
            bgColor: "rgba(15, 23, 42, 0.85)",
            borderColor: e.state === "mst" ? "#10b981" : "#64748b",
            scale: 0.48,
          });
          wSprite.position.set(mid.x, mid.y + 0.28, mid.z + 0.2);
          group.add(wSprite);
        }
      });

      // Nodes
      nList.forEach((n) => {
        const pos = posMap.get(n.id);
        const pal = nodePalette(n.state);
        const geo = new THREE.SphereGeometry(0.45, 24, 24);
        const mat = new THREE.MeshStandardMaterial({
          color: pal.c,
          emissive: pal.e,
          emissiveIntensity: n.state === "unvisited" ? 0.45 : 0.85,
          metalness: 0.3,
          roughness: 0.2,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos);
        mesh.userData = { pulse: n.state === "frontier" };
        group.add(mesh);

        const labelText = n.subLabel ? `${n.label} (${n.subLabel})` : n.label;
        const label = makeTextSprite(labelText, {
          fontSize: 34,
          scale: n.subLabel ? 0.85 : 0.65,
          borderColor: n.state === "visited" || n.state === "mst" ? "#10b981" : "#38bdf8",
        });
        label.position.set(pos.x, pos.y + 0.72, pos.z + 0.15);
        group.add(label);
      });
    }

    function animate() {
      const s = stateRef.current;
      const sig = JSON.stringify([s.nodes, s.edges]);
      if (sig !== lastSig) {
        lastSig = sig;
        rebuild();
      }

      const t = clock.getElapsedTime();
      group.children.forEach((ch) => {
        if (ch.userData?.pulse) {
          const sc = 1 + Math.sin(t * 6) * 0.1;
          ch.scale.set(sc, sc, sc);
        }
      });

      controls.update();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 410;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    const observer = new ResizeObserver(handleResize);
    observer.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      clearGroup(group);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={mountRef}
        className={`stage-3d-canvas ${heightClass} w-full cursor-grab rounded-xl bg-slate-950/60 active:cursor-grabbing`}
      />
      <div className="pointer-events-none absolute bottom-2.5 right-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-400">
        Drag to orbit 3D • Scroll to zoom
      </div>
    </div>
  );
}
