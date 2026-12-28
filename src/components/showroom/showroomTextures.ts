import * as THREE from "three";

export interface ShowroomFloorTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates seamless 1024x1024 dark satin polished-concrete PBR maps
 * (organic trowel clouding + fine mineral micro-grain, ZERO grid lines)
 * for an automotive luxury delivery bay floor.
 */
export function createArchitecturalFloorTextures(): ShowroomFloorTextures | null {
  if (typeof document === "undefined") return null;

  const size = 1024;

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d");
  const rCtx = roughCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");
  if (!cCtx || !rCtx || !bCtx) return null;

  let seed = 20270550;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Neutral white-grey multiplier so material.color (#16181c) drives exact satin charcoal tone
  cCtx.fillStyle = "#e2e5ea";
  cCtx.fillRect(0, 0, size, size);

  // Satin roughness base centered near 1.0 multiplier so material.roughness=0.35 holds true
  rCtx.fillStyle = "rgb(218, 218, 218)";
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "rgb(132, 132, 132)";
  bCtx.fillRect(0, 0, size, size);

  // Seamless organic troweled polished-concrete clouding (no grid lines)
  for (let i = 0; i < 190; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const radius = 65 + rand() * 175;
    const isLight = rand() > 0.48;
    const alphaC = 0.022 + rand() * 0.032;
    const alphaR = 0.06 + rand() * 0.09;

    const drawWrapped = (
      ctx: CanvasRenderingContext2D,
      innerColor: string
    ) => {
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = x + ox;
          const cy = y + oy;
          if (
            cx + radius < 0 ||
            cx - radius > size ||
            cy + radius < 0 ||
            cy - radius > size
          ) {
            continue;
          }
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
          grad.addColorStop(0, innerColor);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    drawWrapped(
      cCtx,
      isLight
        ? `rgba(255, 255, 255, ${alphaC})`
        : `rgba(110, 118, 130, ${alphaC})`
    );
    drawWrapped(
      rCtx,
      isLight
        ? `rgba(255, 255, 255, ${alphaR})`
        : `rgba(145, 145, 145, ${alphaR})`
    );
    drawWrapped(
      bCtx,
      isLight
        ? `rgba(165, 165, 165, ${alphaC * 0.8})`
        : `rgba(105, 105, 105, ${alphaC * 0.8})`
    );
  }

  // Fine stone/micro-cement mineral grain so satin specular reflections feel physical
  for (let i = 0; i < 5000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    const v = rand() > 0.5 ? 245 : 155;
    cCtx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.03)`;
    cCtx.fillRect(x, y, s, s);

    const rv = rand() > 0.5 ? 245 : 175;
    rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.065)`;
    rCtx.fillRect(x, y, s, s);
  }

  const configure = (
    canvas: HTMLCanvasElement,
    isColor: boolean
  ): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 7);
    tex.anisotropy = 8;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const map = configure(colorCanvas, true);
  const roughnessMap = configure(roughCanvas, false);
  const bumpMap = configure(bumpCanvas, false);

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates a soft elliptical under-chassis ambient occlusion texture
 * to ground the Hilux visually with realistic weight beneath the axles & sills.
 */
export function createChassisOcclusionTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(1, 2.0);
  const grad = ctx.createRadialGradient(0, 0, 14, 0, 0, 118);
  grad.addColorStop(0.0, "rgba(2, 3, 5, 0.94)");
  grad.addColorStop(0.55, "rgba(2, 3, 5, 0.64)");
  grad.addColorStop(0.82, "rgba(2, 3, 5, 0.18)");
  grad.addColorStop(1.0, "rgba(2, 3, 5, 0.0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial light pool texture for forward headlight beams & rear taillight floor glow.
 */
export function createRadialGlowTexture(
  innerRgba: string,
  midRgba: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
