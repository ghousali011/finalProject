"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Full-screen subtle 3D starfield & glowing holographic grid floor behind the app.
 * Uses plain Three.js so it is easy to inspect and modify.
 */
export default function AmbientBackdrop3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040714, 0.035);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 4.5, 14);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Holographic floor grid
    const grid = new THREE.GridHelper(60, 40, 0x0ea5e9, 0x0f2547);
    grid.position.y = -3.6;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    // Ambient floating particles
    const particleCount = 260;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cyan = new THREE.Color(0x22d3ee);
    const emerald = new THREE.Color(0x10b981);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 42;
      positions[i * 3 + 1] = (Math.random() - 0.35) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
      const c = i % 3 === 0 ? emerald : cyan;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let frameId = null;
    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.025;
      grid.position.z = (t * 0.6) % 1.5;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
      aria-hidden="true"
    />
  );
}
