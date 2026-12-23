import * as THREE from "three";

/**
 * Creates a crisp glowing text label sprite from an offscreen 2D canvas.
 * Easy to understand and avoids loading external 3D font JSON files.
 */
export function makeTextSprite(text, options = {}) {
  const {
    fontSize = 36,
    textColor = "#f8fafc",
    bgColor = "rgba(4, 10, 26, 0.78)",
    borderColor = "rgba(56, 189, 248, 0.55)",
    scale = 0.9,
  } = options;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(18, 24, 220, 80, 20);
    ctx.fill();
  }
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(18, 24, 220, 80, 20);
    ctx.stroke();
  }

  ctx.fillStyle = textColor;
  ctx.font = `bold ${fontSize}px Inter, Segoe UI, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(text), 128, 65);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scale * 2, scale, 1);
  return sprite;
}

/**
 * Disposes Three.js geometries, materials, and textures recursively inside a Group.
 */
export function clearGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child.children && child.children.length > 0) {
      clearGroup(child);
    }
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      } else {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
    }
  }
}
