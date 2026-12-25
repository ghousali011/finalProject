"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { makeTextSprite, clearGroup } from "./threeHelpers";

/**
 * Interactive 3D Memory-Block Stage for Singly/Doubly Linked Lists, Stack, and Queue.
 * Renders glowing 3D node capsules, cylinder/cone pointer arrows, and beacon labels.
 */
export default function LinkedNodes3D({
  nodes = [],
  mode = "singly",
  activeIds = [],
  newId = null,
  deletingId = null,
  pointers = {},
  heightClass = "h-[360px]",
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ nodes, mode, activeIds, newId, deletingId, pointers });
  stateRef.current = { nodes, mode, activeIds, newId, deletingId, pointers };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 13.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 1.2, 0);

    scene.add(new THREE.AmbientLight(0xcbd5e1, 1.3));
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);
    const accentLight = new THREE.PointLight(0x10b981, 10, 25);
    accentLight.position.set(-6, 4, 4);
    scene.add(accentLight);

    const grid = new THREE.GridHelper(22, 22, 0x10b981, 0x1e293b);
    grid.position.y = -0.3;
    grid.material.opacity = 0.3;
    grid.material.transparent = true;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);

    let lastSig = "";
    let frameId = null;
    const clock = new THREE.Clock();

    function addArrow(from, to, colorHex, yOffset = 0) {
      const start = new THREE.Vector3(from.x, from.y + yOffset, from.z);
      const end = new THREE.Vector3(to.x, to.y + yOffset, to.z);
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      if (len < 0.2) return;

      const unit = dir.clone().normalize();
      const shaftLen = Math.max(0.1, len - 0.35);

      const shaftGeo = new THREE.CylinderGeometry(0.045, 0.045, shaftLen, 10);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.7,
      });
      const shaft = new THREE.Mesh(shaftGeo, mat);
      shaft.position.copy(start).addScaledVector(unit, shaftLen / 2);
      shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
      group.add(shaft);

      const headGeo = new THREE.ConeGeometry(0.14, 0.32, 12);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.copy(start).addScaledVector(unit, len - 0.16);
      head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
      group.add(head);
    }

    function rebuild() {
      clearGroup(group);
      const { nodes: list, mode: m, activeIds: act, newId: nid, deletingId: did, pointers: ptrs } =
        stateRef.current;

      if (!list || list.length === 0) {
        const emptySprite = makeTextSprite("EMPTY (NULL)", {
          fontSize: 34,
          textColor: "#94a3b8",
          borderColor: "#475569",
          scale: 1.2,
        });
        emptySprite.position.set(0, 1.3, 0);
        group.add(emptySprite);
        return;
      }

      const isStack = m === "stack";
      const n = list.length;
      const spacing = isStack ? 1.45 : Math.min(2.6, 13.5 / Math.max(1, n));
      const positions = list.map((_, i) =>
        isStack
          ? new THREE.Vector3(0, 0.8 + i * spacing, 0)
          : new THREE.Vector3(-((n - 1) * spacing) / 2 + i * spacing, 1.4, 0)
      );

      list.forEach((node, i) => {
        const pos = positions[i];
        const isAct = act.includes(node.id);
        const isNew = nid === node.id;
        const isDel = did === node.id;

        const color = isDel
          ? 0xf43f5e
          : isNew
          ? 0x10b981
          : isAct
          ? 0xf59e0b
          : 0x0ea5e9;

        const boxGeo = new THREE.BoxGeometry(1.45, 0.95, 0.95);
        const boxMat = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: isAct || isNew || isDel ? 0.8 : 0.35,
          metalness: 0.35,
          roughness: 0.25,
        });
        const mesh = new THREE.Mesh(boxGeo, boxMat);
        mesh.position.copy(pos);
        mesh.userData = { float: isAct || isNew, baseY: pos.y };
        group.add(mesh);

        // Node value sprite
        const valSprite = makeTextSprite(node.value, {
          fontSize: 42,
          scale: 0.82,
          borderColor: isDel ? "#f43f5e" : isNew ? "#10b981" : "#38bdf8",
        });
        valSprite.position.set(pos.x, pos.y + 0.85, pos.z);
        group.add(valSprite);

        // Pointer badges (HEAD, TAIL, TOP, FRONT, REAR)
        const badges = Object.entries(ptrs || {})
          .filter(([, id]) => id === node.id)
          .map(([k]) => k.toUpperCase());
        if (badges.length > 0) {
          const badge = makeTextSprite(badges.join(" / "), {
            fontSize: 28,
            textColor: "#a7f3d0",
            bgColor: "rgba(6, 78, 59, 0.88)",
            borderColor: "#34d399",
            scale: 0.78,
          });
          badge.position.set(pos.x, pos.y - 0.85, pos.z + 0.3);
          group.add(badge);
        }

        // Next / Prev arrows between consecutive nodes
        if (!isStack && i < n - 1) {
          const nextPos = positions[i + 1];
          const from = new THREE.Vector3(pos.x + 0.78, pos.y, pos.z);
          const to = new THREE.Vector3(nextPos.x - 0.78, nextPos.y, nextPos.z);
          if (m === "doubly") {
            addArrow(from, to, 0x22d3ee, 0.16);
            addArrow(to, from, 0xa855f7, -0.16);
          } else {
            addArrow(from, to, 0x22d3ee, 0);
          }
        }
      });
    }

    function animate() {
      const s = stateRef.current;
      const sig = JSON.stringify([s.nodes, s.mode, s.activeIds, s.newId, s.deletingId, s.pointers]);
      if (sig !== lastSig) {
        lastSig = sig;
        rebuild();
      }

      const t = clock.getElapsedTime();
      group.children.forEach((ch) => {
        if (ch.userData?.float) {
          ch.position.y = ch.userData.baseY + Math.sin(t * 5) * 0.12;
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
