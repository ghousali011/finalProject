"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { makeTextSprite, clearGroup } from "./threeHelpers";

/**
 * Interactive 3D Binary Tree Canvas for BST, Red-Black Trees, and Recursion Trees.
 * Expects node objects: { id, label, x, y, colorType?: 'default'|'active'|'found'|'red'|'black'|'successor' }
 * and edge objects: { fromId, toId, active?: boolean }.
 */
export default function Tree3D({
  nodes = [],
  edges = [],
  heightClass = "h-[400px]",
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ nodes, edges });
  stateRef.current = { nodes, edges };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 13.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.4, 0);

    scene.add(new THREE.AmbientLight(0xdbeafe, 1.35));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    keyLight.position.set(5, 10, 8);
    scene.add(keyLight);
    const rim = new THREE.PointLight(0xa855f7, 8, 25);
    rim.position.set(-7, 2, -5);
    scene.add(rim);

    const floor = new THREE.GridHelper(22, 22, 0x0ea5e9, 0x1e293b);
    floor.position.y = -4.2;
    floor.material.opacity = 0.25;
    floor.material.transparent = true;
    scene.add(floor);

    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    let lastSig = "";
    let frameId = null;
    const clock = new THREE.Clock();

    function getPalette(colorType) {
      switch (colorType) {
        case "active":
          return { c: 0xf59e0b, e: 0xb45309 };
        case "found":
          return { c: 0x10b981, e: 0x047857 };
        case "successor":
          return { c: 0xec4899, e: 0x9d174d };
        case "red":
          return { c: 0xef4444, e: 0xb91c1c };
        case "black":
          return { c: 0x1e293b, e: 0x0f172a };
        default:
          return { c: 0x0ea5e9, e: 0x0369a1 };
      }
    }

    function rebuild() {
      clearGroup(treeGroup);
      const { nodes: nList, edges: eList } = stateRef.current;

      if (!nList || nList.length === 0) {
        const empty = makeTextSprite("Tree Empty — Insert a Key", {
          fontSize: 30,
          textColor: "#94a3b8",
          borderColor: "#475569",
          scale: 1.4,
        });
        empty.position.set(0, 0.5, 0);
        treeGroup.add(empty);
        return;
      }

      const posMap = new Map();
      nList.forEach((n) => {
        posMap.set(n.id, new THREE.Vector3(n.x, n.y, n.z || 0));
      });

      // Draw edges as glowing 3D cylinders
      eList.forEach((e) => {
        const a = posMap.get(e.fromId);
        const b = posMap.get(e.toId);
        if (!a || !b) return;
        const dir = new THREE.Vector3().subVectors(b, a);
        const len = dir.length();
        if (len < 0.05) return;

        const geo = new THREE.CylinderGeometry(
          e.active ? 0.065 : 0.035,
          e.active ? 0.065 : 0.035,
          len,
          10
        );
        const mat = new THREE.MeshStandardMaterial({
          color: e.active ? 0xfbbf24 : 0x38bdf8,
          emissive: e.active ? 0xd97706 : 0x0284c7,
          emissiveIntensity: e.active ? 1.0 : 0.4,
        });
        const cyl = new THREE.Mesh(geo, mat);
        cyl.position.copy(a).addScaledVector(dir.clone().normalize(), len / 2);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        treeGroup.add(cyl);
      });

      // Draw nodes as 3D spheres with glowing sprites
      nList.forEach((n) => {
        const pos = posMap.get(n.id);
        const pal = getPalette(n.colorType);
        const sphereGeo = new THREE.SphereGeometry(0.42, 24, 24);
        const sphereMat = new THREE.MeshStandardMaterial({
          color: pal.c,
          emissive: pal.e,
          emissiveIntensity: n.colorType === "black" ? 0.15 : 0.75,
          metalness: 0.3,
          roughness: 0.25,
        });
        const sphere = new THREE.Mesh(sphereGeo, sphereMat);
        sphere.position.copy(pos);
        sphere.userData = {
          pulse: n.colorType === "active" || n.colorType === "found" || n.colorType === "successor",
        };
        treeGroup.add(sphere);

        if (n.colorType === "active" || n.colorType === "found") {
          const haloGeo = new THREE.RingGeometry(0.48, 0.62, 28);
          const haloMat = new THREE.MeshBasicMaterial({
            color: pal.c,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
          });
          const halo = new THREE.Mesh(haloGeo, haloMat);
          halo.position.copy(pos);
          halo.userData = { halo: true };
          treeGroup.add(halo);
        }

        const label = makeTextSprite(n.label, {
          fontSize: 40,
          scale: 0.68,
          borderColor:
            n.colorType === "red"
              ? "#ef4444"
              : n.colorType === "found"
              ? "#10b981"
              : n.colorType === "active"
              ? "#f59e0b"
              : "#38bdf8",
        });
        label.position.set(pos.x, pos.y + 0.68, pos.z + 0.1);
        treeGroup.add(label);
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
      treeGroup.children.forEach((ch) => {
        if (ch.userData?.pulse) {
          const sc = 1 + Math.sin(t * 5) * 0.08;
          ch.scale.set(sc, sc, sc);
        }
        if (ch.userData?.halo) {
          ch.lookAt(camera.position);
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
      const h = container.clientHeight || 400;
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
      clearGroup(treeGroup);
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
