"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { makeTextSprite, clearGroup } from "./threeHelpers";

const STATE_COLORS = {
  default: { color: 0x8372ff, emissive: 0x4736b9 },
  comparing: { color: 0xf59e0b, emissive: 0xb45309 },
  swapping: { color: 0xec4899, emissive: 0x9d174d },
  pivot: { color: 0xa855f7, emissive: 0x6b21a8 },
  sorted: { color: 0x10b981, emissive: 0x047857 },
  discarded: { color: 0x334155, emissive: 0x0f172a },
};

/**
 * Interactive 3D Bar Stage for Sorting, Searching, and k-Select.
 * Drag to orbit, scroll to zoom, and watch 3D bars glow & pulse smoothly.
 */
export default function ArrayBars3D({
  array = [],
  comparing = [],
  swapping = [],
  sorted = [],
  pivot = -1,
  discarded = [],
  pointers = {},
  heightClass = "h-[360px]",
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    array,
    comparing,
    swapping,
    sorted,
    pivot,
    discarded,
    pointers,
  });

  stateRef.current = {
    array,
    comparing,
    swapping,
    sorted,
    pivot,
    discarded,
    pointers,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 6.2, 14.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 1.8, 0);
    controls.minDistance = 6;
    controls.maxDistance = 26;

    // Studio neon lighting
    scene.add(new THREE.AmbientLight(0xcbd5e1, 1.25));
    const keyLight = new THREE.DirectionalLight(0xd9d6ff, 2.2);
    keyLight.position.set(6, 12, 8);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xec4899, 10, 30);
    rimLight.position.set(-8, 5, -6);
    scene.add(rimLight);

    // Stage floor grid
    const stageGrid = new THREE.GridHelper(20, 20, 0x7c6cf4, 0x1e293b);
    stageGrid.position.y = 0;
    stageGrid.material.opacity = 0.35;
    stageGrid.material.transparent = true;
    scene.add(stageGrid);

    const barsGroup = new THREE.Group();
    scene.add(barsGroup);

    let lastSignature = "";
    let frameId = null;
    const clock = new THREE.Clock();

    function rebuildBars() {
      clearGroup(barsGroup);
      const { array: arr, comparing: cmp, swapping: swp, sorted: srt, pivot: piv, discarded: dsc, pointers: ptrs } =
        stateRef.current;

      if (!arr || arr.length === 0) return;

      const maxVal = Math.max(10, ...arr.map((v) => Math.abs(Number(v) || 0)));
      const n = arr.length;
      const spacing = Math.min(1.35, 13.5 / n);
      const barWidth = spacing * 0.68;
      const startX = -((n - 1) * spacing) / 2;

      for (let i = 0; i < n; i++) {
        const val = Number(arr[i]) || 0;
        const normHeight = Math.max(0.35, (Math.abs(val) / maxVal) * 5.2);
        const x = startX + i * spacing;

        let role = "default";
        if (dsc.includes(i)) role = "discarded";
        if (srt.includes(i)) role = "sorted";
        if (piv === i) role = "pivot";
        if (cmp.includes(i)) role = "comparing";
        if (swp.includes(i)) role = "swapping";

        const palette = STATE_COLORS[role];

        const geo = new THREE.BoxGeometry(barWidth, normHeight, barWidth);
        const mat = new THREE.MeshStandardMaterial({
          color: palette.color,
          emissive: palette.emissive,
          emissiveIntensity: role === "default" ? 0.38 : 0.9,
          metalness: 0.35,
          roughness: 0.25,
          transparent: role === "discarded",
          opacity: role === "discarded" ? 0.35 : 1,
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, normHeight / 2, 0);
        mesh.userData = { role, baseY: normHeight / 2 };
        barsGroup.add(mesh);

        // Glowing highlight ring under active bars
        if (role === "comparing" || role === "swapping" || role === "pivot") {
          const ringGeo = new THREE.RingGeometry(barWidth * 0.55, barWidth * 0.78, 24);
          const ringMat = new THREE.MeshBasicMaterial({
            color: palette.color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(x, 0.03, 0);
          ring.userData = { pulse: true };
          barsGroup.add(ring);
        }

        // Value label above bar
        const label = makeTextSprite(val, {
          fontSize: 38,
          scale: Math.min(0.8, spacing * 0.58),
          borderColor:
            role === "swapping"
              ? "#ec4899"
              : role === "comparing"
              ? "#f59e0b"
              : role === "sorted"
              ? "#10b981"
              : "#9585ff",
        });
        label.position.set(x, normHeight + 0.55, 0);
        barsGroup.add(label);

        // Pointer tags (low, mid, high, pivot, etc.) below bar
        const activePtrs = Object.entries(ptrs || {})
          .filter(([, idx]) => idx === i)
          .map(([name]) => name.toUpperCase());

        if (activePtrs.length > 0) {
          const ptrSprite = makeTextSprite(activePtrs.join("/"), {
            fontSize: 30,
            textColor: "#fef08a",
            bgColor: "rgba(124, 58, 237, 0.85)",
            borderColor: "#c084fc",
            scale: Math.min(0.75, spacing * 0.55),
          });
          ptrSprite.position.set(x, -0.45, 0.45);
          barsGroup.add(ptrSprite);
        }
      }
    }

    function animate() {
      const s = stateRef.current;
      const sig = JSON.stringify([
        s.array,
        s.comparing,
        s.swapping,
        s.sorted,
        s.pivot,
        s.discarded,
        s.pointers,
      ]);
      if (sig !== lastSignature) {
        lastSignature = sig;
        rebuildBars();
      }

      const t = clock.getElapsedTime();
      barsGroup.children.forEach((child) => {
        if (child.userData?.role === "swapping") {
          child.position.y = child.userData.baseY + Math.abs(Math.sin(t * 7)) * 0.28;
        }
        if (child.userData?.pulse) {
          const sc = 1 + Math.sin(t * 6) * 0.14;
          child.scale.set(sc, sc, sc);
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
      const h = container.clientHeight || 360;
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
      clearGroup(barsGroup);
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
