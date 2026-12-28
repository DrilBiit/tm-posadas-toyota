"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import gsap from "gsap";
import {
  DRACO_DECODER_PATH,
  LightingMode,
  PaintOption,
  VEHICLE_GLB_PATH,
} from "@/data/showroom";

const GLASS_MATERIAL_NAMES = new Set([
  "glass_windows",
  "glass_headlight",
  "glass_red",
  "glass_tinted",
]);

const PROTECTED_GRILLE_MESHES = new Set(["Parrilla_Frontal"]);
const PROTECTED_GRILLE_MATERIALS = new Set([
  "Grille_Logo_Dark",
  "badge_img",
  "Chrome_light",
]);

const DARK_PAINT_IDS = new Set([
  "rojo-metalizado",
  "gris-ceniza",
  "negro-mica",
]);

const TAILGATE_LOGO_TITANIUM = {
  hex: "#B8BDC4",
  metalness: 0.65,
  roughness: 0.28,
};

const TAILGATE_LOGO_DARK = {
  hex: "#1B1E24",
  metalness: 0.55,
  roughness: 0.32,
};

const EMISSIVE_CONFIG: Record<
  "front_light_emissive" | "red_emissive" | "indicator" | "bulp",
  { off: number; onDay: number; onNight: number; color?: string }
> = {
  front_light_emissive: {
    off: 0.0,
    onDay: 3.2,
    onNight: 5.8,
    color: "#d8eeff",
  },
  red_emissive: {
    off: 0.0,
    onDay: 2.6,
    onNight: 4.6,
    color: "#ff0c1a",
  },
  indicator: {
    off: 0.0,
    onDay: 1.3,
    onNight: 2.2,
    color: "#ff8a00",
  },
  // Single-sided internal bulb mesh in source GLB — keep off to prevent asymmetry
  bulp: { off: 0.0, onDay: 0.0, onNight: 0.0 },
};

type EmissiveName = keyof typeof EMISSIVE_CONFIG;

export interface OpticAnchors {
  frontLeft: [number, number, number];
  frontRight: [number, number, number];
  rearLeft: [number, number, number];
  rearRight: [number, number, number];
}

function computeLeftRightOptics(
  root: THREE.Object3D,
  meshName: string,
  materialName: string,
  zEdge: "max" | "min"
): { left: [number, number, number]; right: [number, number, number] } | null {
  const leftBox = new THREE.Box3();
  const rightBox = new THREE.Box3();
  let hasLeft = false;
  let hasRight = false;
  const v = new THREE.Vector3();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const isTargetMesh =
      obj.name === meshName || obj.parent?.name === meshName;
    if (!isTargetMesh) return;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const hasMat = mats.some((m) => m && m.name === materialName);
    if (!hasMat) return;

    const pos = obj.geometry.getAttribute("position");
    if (!pos) return;

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (v.x >= 0) {
        leftBox.expandByPoint(v);
        hasLeft = true;
      } else {
        rightBox.expandByPoint(v);
        hasRight = true;
      }
    }
  });

  if (!hasLeft || !hasRight) return null;

  const lc = leftBox.getCenter(new THREE.Vector3());
  const rc = rightBox.getCenter(new THREE.Vector3());
  return {
    left: [lc.x, lc.y, zEdge === "max" ? leftBox.max.z : leftBox.min.z],
    right: [rc.x, rc.y, zEdge === "max" ? rightBox.max.z : rightBox.min.z],
  };
}

export interface ShowroomDebugState {
  loaded: boolean;
  error: string | null;
  wheelMinY: number | null;
  frontWheelZ: number | null;
  rearWheelZ: number | null;
  paintId: string;
  paintHex: string;
  bodyPaintMeshes: string[];
  grilleMaterialUntouched: boolean;
  grilleBaseHex: string | null;
  tailgateOpen: boolean;
  tailgateRotationX: number;
  lightingMode: LightingMode;
  lightsOn: boolean;
  emissiveIntensities: Record<string, number>;
}

declare global {
  interface Window {
    __TM_SHOWROOM__?: ShowroomDebugState;
  }
}

interface HiluxModelProps {
  paint: PaintOption;
  isTailgateOpen: boolean;
  lightingMode: LightingMode;
  lightsOn: boolean;
  onOpticsReady?: (anchors: OpticAnchors) => void;
  onProgress?: (percent: number) => void;
  onLoaded?: () => void;
  onError?: (message: string) => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function HiluxModel({
  paint,
  isTailgateOpen,
  lightingMode,
  lightsOn,
  onOpticsReady,
  onProgress,
  onLoaded,
  onError,
}: HiluxModelProps) {
  const [scene, setScene] = useState<THREE.Group | null>(null);

  const bodyPaintMaterialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const emissiveMaterialsRef = useRef<
    Partial<Record<EmissiveName, THREE.MeshStandardMaterial>>
  >({});
  const tailgateRef = useRef<THREE.Object3D | null>(null);
  const tailgateLogoMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const initialGrilleHexRef = useRef<string | null>(null);
  const grilleMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const bodyPaintMeshesRef = useRef<string[]>([]);
  const wheelStatsRef = useRef<{
    minY: number;
    frontZ: number;
    rearZ: number;
  } | null>(null);

  const paintRef = useRef(paint);
  const lightingModeRef = useRef(lightingMode);
  const lightsOnRef = useRef(lightsOn);
  const tailgateOpenRef = useRef(isTailgateOpen);

  paintRef.current = paint;
  lightingModeRef.current = lightingMode;
  lightsOnRef.current = lightsOn;
  tailgateOpenRef.current = isTailgateOpen;

  // Sync debug telemetry helper
  const syncDebugState = (loaded: boolean, error: string | null = null) => {
    if (typeof window === "undefined") return;
    const emissiveIntensities: Record<string, number> = {};
    (Object.keys(EMISSIVE_CONFIG) as EmissiveName[]).forEach((name) => {
      const mat = emissiveMaterialsRef.current[name];
      if (mat) emissiveIntensities[name] = Number(mat.emissiveIntensity.toFixed(2));
    });

    const currentGrilleHex = grilleMaterialRef.current
      ? `#${grilleMaterialRef.current.color.getHexString()}`
      : null;

    window.__TM_SHOWROOM__ = {
      loaded,
      error,
      wheelMinY: wheelStatsRef.current
        ? Number(wheelStatsRef.current.minY.toFixed(5))
        : null,
      frontWheelZ: wheelStatsRef.current
        ? Number(wheelStatsRef.current.frontZ.toFixed(3))
        : null,
      rearWheelZ: wheelStatsRef.current
        ? Number(wheelStatsRef.current.rearZ.toFixed(3))
        : null,
      paintId: paintRef.current.id,
      paintHex: paintRef.current.hex,
      bodyPaintMeshes: bodyPaintMeshesRef.current,
      grilleMaterialUntouched:
        initialGrilleHexRef.current !== null &&
        currentGrilleHex === initialGrilleHexRef.current,
      grilleBaseHex: currentGrilleHex,
      tailgateOpen: tailgateOpenRef.current,
      tailgateRotationX: tailgateRef.current
        ? Number(tailgateRef.current.rotation.x.toFixed(3))
        : 0,
      lightingMode: lightingModeRef.current,
      lightsOn: lightsOnRef.current,
      emissiveIntensities,
    };
  };

  // Load GLB with explicit GLTFLoader + DRACOLoader
  useEffect(() => {
    let cancelled = false;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_DECODER_PATH);
    dracoLoader.setDecoderConfig({ type: "wasm" });

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      VEHICLE_GLB_PATH,
      (gltf) => {
        if (cancelled) return;

        const root = gltf.scene;
        root.updateMatrixWorld(true);

        const paintSet = new Set<THREE.MeshPhysicalMaterial>();
        const paintMeshes = new Set<string>();
        const tailgateLogoMats: THREE.MeshStandardMaterial[] = [];
        const emissives: Partial<
          Record<EmissiveName, THREE.MeshStandardMaterial>
        > = {};

        root.traverse((obj) => {
          if (obj.name === "Porton_Trasero") {
            tailgateRef.current = obj;
          }

          if (obj instanceof THREE.Mesh) {
            const isTailgatePart =
              obj.name === "Porton_Trasero" ||
              obj.parent?.name === "Porton_Trasero";
            const isArrayMat = Array.isArray(obj.material);
            const materials = isArrayMat
              ? [...obj.material]
              : [obj.material];

            const isGlassMesh = materials.some(
              (m) => m && GLASS_MATERIAL_NAMES.has(m.name)
            );
            obj.castShadow = !isGlassMesh;
            obj.receiveShadow = true;

            let replacedTailgateLogo = false;

            materials.forEach((mat, matIdx) => {
              if (!mat) return;

              // Clone Grille_Logo_Dark ONLY on Porton_Trasero so tailgate TOYOTA letters
              // get crisp satin titanium contrast on dark paints without touching Parrilla_Frontal
              if (
                mat.name === "Grille_Logo_Dark" &&
                mat instanceof THREE.MeshStandardMaterial
              ) {
                if (isTailgatePart) {
                  const cloned = mat.clone();
                  cloned.name = "Tailgate_Logo_Adaptive";
                  materials[matIdx] = cloned;
                  tailgateLogoMats.push(cloned);
                  replacedTailgateLogo = true;
                } else {
                  grilleMaterialRef.current = mat;
                  if (!initialGrilleHexRef.current) {
                    initialGrilleHexRef.current = `#${mat.color.getHexString()}`;
                  }
                }
              }

              // Strictly isolate body_paint and guard grille/badge meshes & materials
              if (
                mat.name === "body_paint" &&
                !PROTECTED_GRILLE_MESHES.has(obj.name) &&
                !PROTECTED_GRILLE_MATERIALS.has(mat.name) &&
                mat instanceof THREE.MeshStandardMaterial
              ) {
                // Only compute vertex normals if the exported geometry lacks clean normals
                const normalAttr = obj.geometry.getAttribute("normal");
                if (!normalAttr || normalAttr.count === 0) {
                  obj.geometry.computeVertexNormals();
                }
                paintSet.add(mat as THREE.MeshPhysicalMaterial);
                paintMeshes.add(obj.name);
              }

              if (
                mat.name in EMISSIVE_CONFIG &&
                mat instanceof THREE.MeshStandardMaterial
              ) {
                emissives[mat.name as EmissiveName] = mat;
              }
            });

            if (replacedTailgateLogo) {
              obj.material = isArrayMat ? materials : materials[0];
            }
          }
        });

        bodyPaintMaterialsRef.current = Array.from(paintSet);
        bodyPaintMeshesRef.current = Array.from(paintMeshes);
        tailgateLogoMaterialsRef.current = tailgateLogoMats;
        emissiveMaterialsRef.current = emissives;

        // Ground all 4 tires precisely on Y = 0.0 and center X/Z cleanly (front facing +Z)
        const tireNames = [
          "Neumatico_FL",
          "Neumatico_FR",
          "Neumatico_RL",
          "Neumatico_RR",
        ];
        const tireBox = new THREE.Box3();
        let foundTires = 0;

        tireNames.forEach((name) => {
          const tire = root.getObjectByName(name);
          if (tire) {
            tireBox.expandByObject(tire);
            foundTires += 1;
          }
        });

        const fullBox = new THREE.Box3().setFromObject(root);
        const minY = foundTires > 0 ? tireBox.min.y : fullBox.min.y;
        const center = fullBox.getCenter(new THREE.Vector3());

        root.position.set(-center.x, -minY, -center.z);
        root.updateMatrixWorld(true);

        // Verify post-grounding tire minY and front/rear Z coordinates
        const verifiedTireBox = new THREE.Box3();
        tireNames.forEach((name) => {
          const tire = root.getObjectByName(name);
          if (tire) verifiedTireBox.expandByObject(tire);
        });
        const fl = root.getObjectByName("Rueda_FL");
        const rl = root.getObjectByName("Rueda_RL");
        const flWorld = fl
          ? fl.getWorldPosition(new THREE.Vector3())
          : new THREE.Vector3(0, 0, 1);
        const rlWorld = rl
          ? rl.getWorldPosition(new THREE.Vector3())
          : new THREE.Vector3(0, 0, -1);

        wheelStatsRef.current = {
          minY: foundTires > 0 ? verifiedTireBox.min.y : 0,
          frontZ: flWorld.z,
          rearZ: rlWorld.z,
        };

        // Measure exact front & rear left/right optic anchors from the grounded GLB
        const frontOptics = computeLeftRightOptics(
          root,
          "Faros_Delanteros",
          "front_light_emissive",
          "max"
        );
        const rearOptics = computeLeftRightOptics(
          root,
          "Faros_Traseros",
          "red_emissive",
          "min"
        );
        onOpticsReady?.({
          frontLeft: frontOptics?.left ?? [0.65, 1.12, 2.52],
          frontRight: frontOptics?.right ?? [-0.65, 1.12, 2.52],
          rearLeft: rearOptics?.left ?? [0.78, 1.07, -2.64],
          rearRight: rearOptics?.right ?? [-0.78, 1.07, -2.64],
        });

        // Apply initial paint immediately (no flash of blender orange)
        const initialPaint = paintRef.current;
        const initialColor = new THREE.Color(initialPaint.hex);
        const initialEnvIntensity =
          lightingModeRef.current === "night" ? 0.95 : 1.12;
        bodyPaintMaterialsRef.current.forEach((mat) => {
          mat.color.copy(initialColor);
          mat.metalness = initialPaint.metalness;
          mat.roughness = initialPaint.roughness;
          if ("clearcoat" in mat) {
            mat.clearcoat = initialPaint.clearcoat;
            mat.clearcoatRoughness = initialPaint.clearcoatRoughness;
          }
          mat.envMapIntensity = initialEnvIntensity;
          mat.needsUpdate = true;
        });

        // Apply initial tailgate TOYOTA lettering contrast (titanium silver on dark paint, graphite on light paint)
        const initialLogoStyle = DARK_PAINT_IDS.has(initialPaint.id)
          ? TAILGATE_LOGO_TITANIUM
          : TAILGATE_LOGO_DARK;
        const initialLogoColor = new THREE.Color(initialLogoStyle.hex);
        tailgateLogoMaterialsRef.current.forEach((mat) => {
          mat.color.copy(initialLogoColor);
          mat.metalness = initialLogoStyle.metalness;
          mat.roughness = initialLogoStyle.roughness;
          mat.envMapIntensity = 1.25;
          mat.needsUpdate = true;
        });

        // Apply initial vehicle lights state independently of Day / Night
        const initialLightsOn = lightsOnRef.current;
        const initialMode = lightingModeRef.current;
        (Object.keys(EMISSIVE_CONFIG) as EmissiveName[]).forEach((name) => {
          const mat = emissiveMaterialsRef.current[name];
          if (!mat) return;
          const cfg = EMISSIVE_CONFIG[name];
          if (cfg.color) {
            mat.emissive.set(cfg.color);
          }
          const intensity = initialLightsOn
            ? initialMode === "night"
              ? cfg.onNight
              : cfg.onDay
            : cfg.off;
          mat.emissiveIntensity = intensity;
          mat.toneMapped = intensity <= 1.0;
          mat.needsUpdate = true;
        });

        // Apply initial tailgate rotation
        if (tailgateRef.current) {
          tailgateRef.current.rotation.x = tailgateOpenRef.current ? -1.48 : 0;
        }

        setScene(root);
        syncDebugState(true);
        onProgress?.(100);
        onLoaded?.();
      },
      (xhr) => {
        if (cancelled) return;
        if (xhr.total > 0) {
          const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
          onProgress?.(pct);
        }
      },
      (err) => {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Error al cargar el modelo 3D (Draco/GLB).";
        syncDebugState(false, msg);
        onError?.(msg);
      }
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate official paint changes on body_paint ONLY
  useEffect(() => {
    if (!scene || bodyPaintMaterialsRef.current.length === 0) return;
    const targetColor = new THREE.Color(paint.hex);
    const duration = prefersReducedMotion() ? 0.05 : 0.65;

    const tweens: gsap.core.Tween[] = [];
    bodyPaintMaterialsRef.current.forEach((mat) => {
      tweens.push(
        gsap.to(mat.color, {
          r: targetColor.r,
          g: targetColor.g,
          b: targetColor.b,
          duration,
          ease: "power2.out",
          overwrite: "auto",
          onComplete: () => syncDebugState(true),
        })
      );
      tweens.push(
        gsap.to(mat, {
          metalness: paint.metalness,
          roughness: paint.roughness,
          ...("clearcoat" in mat
            ? {
                clearcoat: paint.clearcoat,
                clearcoatRoughness: paint.clearcoatRoughness,
              }
            : {}),
          duration,
          ease: "power2.out",
          overwrite: "auto",
        })
      );
    });

    // Adapt tailgate TOYOTA letters contrast (titanium silver on dark paints, dark graphite on light paints)
    const logoStyle = DARK_PAINT_IDS.has(paint.id)
      ? TAILGATE_LOGO_TITANIUM
      : TAILGATE_LOGO_DARK;
    const logoTargetColor = new THREE.Color(logoStyle.hex);
    tailgateLogoMaterialsRef.current.forEach((mat) => {
      tweens.push(
        gsap.to(mat.color, {
          r: logoTargetColor.r,
          g: logoTargetColor.g,
          b: logoTargetColor.b,
          duration,
          ease: "power2.out",
          overwrite: "auto",
        })
      );
      tweens.push(
        gsap.to(mat, {
          metalness: logoStyle.metalness,
          roughness: logoStyle.roughness,
          duration,
          ease: "power2.out",
          overwrite: "auto",
        })
      );
    });

    syncDebugState(true);

    return () => {
      tweens.forEach((t) => t.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint, scene]);

  // Animate Porton_Trasero smoothly with GSAP (0 to -1.48 rad)
  useEffect(() => {
    if (!scene || !tailgateRef.current) return;
    const duration = prefersReducedMotion() ? 0.05 : 1.15;
    const tween = gsap.to(tailgateRef.current.rotation, {
      x: isTailgateOpen ? -1.48 : 0,
      duration,
      ease: "power3.inOut",
      overwrite: "auto",
      onUpdate: () => syncDebugState(true),
      onComplete: () => syncDebugState(true),
    });

    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTailgateOpen, scene]);

  // Animate independent Lights (headlights, DRL, taillights, indicators) & envMapIntensity
  useEffect(() => {
    if (!scene) return;
    const duration = prefersReducedMotion() ? 0.05 : 0.65;
    const tweens: gsap.core.Tween[] = [];

    const targetEnvIntensity = lightingMode === "night" ? 0.95 : 1.12;
    bodyPaintMaterialsRef.current.forEach((mat) => {
      tweens.push(
        gsap.to(mat, {
          envMapIntensity: targetEnvIntensity,
          duration,
          ease: "power2.inOut",
          overwrite: "auto",
        })
      );
    });

    (Object.keys(EMISSIVE_CONFIG) as EmissiveName[]).forEach((name) => {
      const mat = emissiveMaterialsRef.current[name];
      if (!mat) return;
      const cfg = EMISSIVE_CONFIG[name];
      if (cfg.color) {
        mat.emissive.set(cfg.color);
      }
      const targetIntensity = lightsOn
        ? lightingMode === "night"
          ? cfg.onNight
          : cfg.onDay
        : cfg.off;

      if (targetIntensity > 1.0) {
        mat.toneMapped = false;
        mat.needsUpdate = true;
      }

      tweens.push(
        gsap.to(mat, {
          emissiveIntensity: targetIntensity,
          duration,
          ease: "power2.inOut",
          overwrite: "auto",
          onComplete: () => {
            if (targetIntensity <= 1.0) {
              mat.toneMapped = true;
              mat.needsUpdate = true;
            }
            syncDebugState(true);
          },
        })
      );
    });

    syncDebugState(true);

    return () => {
      tweens.forEach((t) => t.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightsOn, lightingMode, scene]);

  if (!scene) return null;

  return <primitive object={scene} />;
}
