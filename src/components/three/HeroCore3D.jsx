"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Interactive 3D glowing holographic data-graph centerpiece on the home hub.
 * Responds to pointer movement and smoothly rotates.
 */
export default function HeroCore3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 7.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0x94a3b8, 1.2));
    const cyanLight = new THREE.PointLight(0x22d3ee, 14, 25);
    cyanLight.position.set(4, 4, 4);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xec4899, 10, 25);
    magentaLight.position.set(-4, -3, 3);
    scene.add(magentaLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Outer wireframe icosahedron representing connected graph structure
    const icoGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.Mesh(icoGeo, wireMat);
    rootGroup.add(wireMesh);

    // Glowing vertices on the icosahedron
    const posAttr = icoGeo.attributes.position;
    const seen = new Set();
    const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const nodeMatCyan = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.2,
    });
    const nodeMatEmerald = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.2,
    });

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const sphere = new THREE.Mesh(
        nodeGeo,
        seen.size % 3 === 0 ? nodeMatEmerald : nodeMatCyan
      );
      sphere.position.set(x, y, z);
      rootGroup.add(sphere);
    }

    // Inner glowing octahedron core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.8,
      transparent: true,
      opacity: 0.85,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Orbiting rings
    const ringGeo = new THREE.TorusGeometry(2.75, 0.025, 12, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.45,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 3;
    rootGroup.add(ring1);

    const ring2 = new THREE.Mesh(ringGeo, ringMat);
    ring2.rotation.y = Math.PI / 3;
    rootGroup.add(ring2);

    let targetRotX = 0;
    let targetRotY = 0;

    function onPointerMove(e) {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 0.55;
      targetRotX = ny * 0.35;
    }
    container.addEventListener("pointermove", onPointerMove);

    let frameId = null;
    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();
      rootGroup.rotation.y += (t * 0.28 + targetRotY - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;
      coreMesh.rotation.y = -t * 0.7;
      coreMesh.rotation.z = t * 0.4;
      ring1.rotation.z = t * 0.35;
      ring2.rotation.x = -t * 0.25;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", handleResize);
      icoGeo.dispose();
      wireMat.dispose();
      nodeGeo.dispose();
      nodeMatCyan.dispose();
      nodeMatEmerald.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="h-[310px] w-full cursor-grab active:cursor-grabbing" />;
}
