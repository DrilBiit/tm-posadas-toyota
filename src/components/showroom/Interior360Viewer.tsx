"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import {
  ArrowLeft,
  Compass,
  Gauge,
  MessageCircle,
  Minus,
  Monitor,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  BranchOption,
  PaintOption,
  VEHICLE_MODEL_NAME,
} from "@/data/showroom";
import { buildTmsaWhatsAppUrl } from "@/data/tmsa";

const INTERIOR_IMAGE_CANDIDATES = [
  "/images/hilux_interior_360.jpeg",
  "/images/hilux_interior_360.jpg",
];

// Exact 21:9 (2986 x 1280) curved panoramic screen dimensions — ZERO fisheye distortion
const IMAGE_ASPECT = 2986 / 1280; // 2.3328
const CYLINDER_RADIUS = 12;
const THETA_LENGTH = Math.PI * 0.96; // ~172.8 deg immersive cockpit arc
const THETA_START = Math.PI - THETA_LENGTH / 2; // Centered straight ahead on -Z
const CYLINDER_HEIGHT = (CYLINDER_RADIUS * THETA_LENGTH) / IMAGE_ASPECT; // ~15.51m exact 21:9 proportion
const HOTSPOT_RADIUS = CYLINDER_RADIUS - 0.35;

// Natural driver-eye FOV range (keeps steering wheel & 12.3" screens 100% undistorted)
const DEFAULT_FOV_DESKTOP = 47;
const DEFAULT_FOV_MOBILE = 48;
const MIN_FOV = 38;
const MAX_FOV = 62;

// Initial LHD driver-seat framing: centers TOYOTA steering wheel (~0.388),
// 12.3" digital cluster (~0.415) and Misiones road through the windshield.
// Slight downward aim (py > 0.5) feels seated at driver eye height.
const DRIVER_FOCUS_PX = 0.398;
const DRIVER_FOCUS_PY = 0.515;
const CAMERA_ORBIT_RADIUS = 0.1;

export interface InteriorHotspot {
  id: string;
  title: string;
  badge: string;
  description: string;
  px: number; // Normalized horizontal coordinate [0..1] left->right on 2986x1280 image
  py: number; // Normalized vertical coordinate [0..1] top->bottom on 2986x1280 image
  icon: "multimedia" | "cluster" | "console";
}

const INTERIOR_HOTSPOTS: InteriorHotspot[] = [
  {
    id: "multimedia",
    title: 'Pantalla Multimedia 12,3"',
    badge: "Conectividad",
    description:
      "Conectividad inalámbrica Apple CarPlay / Android Auto, cámara 360° y navegación integrada.",
    px: 0.52,
    py: 0.465,
    icon: "multimedia",
  },
  {
    id: "instrumental",
    title: 'Instrumental Digital 12,3"',
    badge: "Toyota Safety Sense",
    description:
      "Panel 100 % digital configurable + asistencias Toyota Safety Sense.",
    px: 0.415,
    py: 0.468,
    icon: "cluster",
  },
  {
    id: "selector",
    title: "Selector & Confort",
    badge: "Cabina LHD",
    description:
      "Caja automática de 6 marchas, freno de estacionamiento electrónico y climatizador bizona.",
    px: 0.542,
    py: 0.692,
    icon: "console",
  },
];

/**
 * Converts normalized 21:9 panorama coordinates (px left->right, py top->bottom)
 * to exact 3D points on the inside of the curved cylinder centered at -Z.
 */
function panoramaToCylinderVector(
  px: number,
  py: number,
  radius: number
): THREE.Vector3 {
  const theta = Math.PI + (0.5 - px) * THETA_LENGTH;
  const x = radius * Math.sin(theta);
  const y = (0.5 - py) * CYLINDER_HEIGHT;
  const z = radius * Math.cos(theta);
  return new THREE.Vector3(x, y, z);
}

const INITIAL_CAMERA_POSITION: [number, number, number] = (() => {
  const focus = panoramaToCylinderVector(
    DRIVER_FOCUS_PX,
    DRIVER_FOCUS_PY,
    CYLINDER_RADIUS
  ).normalize();
  return [
    -focus.x * CAMERA_ORBIT_RADIUS,
    -focus.y * CAMERA_ORBIT_RADIUS,
    -focus.z * CAMERA_ORBIT_RADIUS,
  ];
})();

function buildInteriorWhatsAppUrl(
  paint: PaintOption,
  branch: BranchOption
): string {
  return buildTmsaWhatsAppUrl(
    `${VEHICLE_MODEL_NAME} · Color ${paint.name} (explorado en Interior 360°) · Sucursal ${branch.name}`
  );
}

interface PanoramaSceneProps {
  texture: THREE.Texture | null;
  targetFov: number;
  hotspotElementsRef: React.MutableRefObject<
    Record<string, HTMLDivElement | null>
  >;
  onBackgroundClick: () => void;
}

function InteriorPanoramaScene({
  texture,
  targetFov,
  hotspotElementsRef,
  onBackgroundClick,
}: PanoramaSceneProps) {
  const { camera, size } = useThree();
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const hotspotVectors = useMemo(
    () =>
      INTERIOR_HOTSPOTS.map((hs) => ({
        id: hs.id,
        worldPos: panoramaToCylinderVector(hs.px, hs.py, HOTSPOT_RADIUS),
      })),
    []
  );

  const projectedVec = useMemo(() => new THREE.Vector3(), []);
  const cameraDir = useMemo(() => new THREE.Vector3(), []);
  const toHotspot = useMemo(() => new THREE.Vector3(), []);

  // Place camera strictly at the LHD driver seat on mount with exact clamped limits
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    camera.position.set(
      INITIAL_CAMERA_POSITION[0],
      INITIAL_CAMERA_POSITION[1],
      INITIAL_CAMERA_POSITION[2]
    );
    controls.target.set(0, 0, 0);
    const limits = computeLimits(targetFov);
    controls.minAzimuthAngle = limits.minAzimuth;
    controls.maxAzimuthAngle = limits.maxAzimuth;
    controls.minPolarAngle = limits.minPolar;
    controls.maxPolarAngle = limits.maxPolar;
    controls.update();
    // Only run on initial scene mount so dragging/zooming isn't reset
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure shader recompiles with USE_MAP as soon as texture loads
  useEffect(() => {
    if (matRef.current && texture) {
      matRef.current.map = texture;
      matRef.current.needsUpdate = true;
    }
  }, [texture]);

  // Dynamically compute strict pan/tilt bounds from current FOV & viewport aspect
  // so the user NEVER sees the back seam or empty edges on any screen or zoom level
  const computeLimits = useCallback(
    (fovDeg: number) => {
      const aspect = Math.max(0.35, size.width / Math.max(1, size.height));
      const vHalf = THREE.MathUtils.degToRad(fovDeg * 0.5);
      const hHalf = Math.atan(aspect * Math.tan(vHalf));

      const maxAz = Math.max(0.05, THETA_LENGTH * 0.5 - hHalf - 0.03);
      const cylHalfVert = Math.atan(
        (CYLINDER_HEIGHT * 0.5) / CYLINDER_RADIUS
      );
      const maxVertTilt = Math.max(0.02, cylHalfVert - vHalf - 0.015);

      return {
        minAzimuth: -maxAz,
        maxAzimuth: maxAz,
        minPolar: Math.PI * 0.5 - maxVertTilt,
        maxPolar: Math.PI * 0.5 + maxVertTilt,
      };
    },
    [size.width, size.height]
  );

  // Smoothly interpolate FOV, keep pan limits locked to image boundaries, and project 3D hotspots
  useFrame(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const delta = targetFov - camera.fov;
      if (Math.abs(delta) > 0.04) {
        camera.fov += delta * 0.14;
        camera.updateProjectionMatrix();
      }

      if (controlsRef.current) {
        const limits = computeLimits(camera.fov);
        controlsRef.current.minAzimuthAngle = limits.minAzimuth;
        controlsRef.current.maxAzimuthAngle = limits.maxAzimuth;
        controlsRef.current.minPolarAngle = limits.minPolar;
        controlsRef.current.maxPolarAngle = limits.maxPolar;
        controlsRef.current.update();
      }
    }

    camera.getWorldDirection(cameraDir);

    for (let i = 0; i < hotspotVectors.length; i++) {
      const { id, worldPos } = hotspotVectors[i];
      const el = hotspotElementsRef.current[id];
      if (!el) continue;

      toHotspot.copy(worldPos).sub(camera.position).normalize();
      const inFront = cameraDir.dot(toHotspot) > 0.15;

      if (!inFront) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      projectedVec.copy(worldPos).project(camera);

      const x = (projectedVec.x * 0.5 + 0.5) * size.width;
      const y = (-projectedVec.y * 0.5 + 0.5) * size.height;

      const inBounds =
        projectedVec.z <= 1 &&
        x >= -40 &&
        x <= size.width + 40 &&
        y >= -40 &&
        y <= size.height + 40;

      if (!inBounds) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
    }
  });

  const initialLimits = computeLimits(targetFov);

  return (
    <>
      <color attach="background" args={["#0B0C0E"]} />

      {/* Undistorted 21:9 Curved Panoramic Cylinder Section (NO 360° sphere fisheye) */}
      <mesh name="Hilux_Interior_Curved_Panorama" onClick={onBackgroundClick}>
        <cylinderGeometry
          args={[
            CYLINDER_RADIUS,
            CYLINDER_RADIUS,
            CYLINDER_HEIGHT,
            72,
            1,
            true,
            THETA_START,
            THETA_LENGTH,
          ]}
        />
        <meshBasicMaterial
          ref={matRef}
          map={texture ?? undefined}
          color={texture ? "#ffffff" : "#12141a"}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>

      {/* First-person clamped OrbitControls from driver eye level */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 0, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.075}
        rotateSpeed={-0.38}
        minAzimuthAngle={initialLimits.minAzimuth}
        maxAzimuthAngle={initialLimits.maxAzimuth}
        minPolarAngle={initialLimits.minPolar}
        maxPolarAngle={initialLimits.maxPolar}
      />
    </>
  );
}

interface Interior360ViewerProps {
  isOpen: boolean;
  onClose: () => void;
  paint: PaintOption;
  branch: BranchOption;
}

export function Interior360Viewer({
  isOpen,
  onClose,
  paint,
  branch,
}: Interior360ViewerProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hotspotElementsRef = useRef<Record<string, HTMLDivElement | null>>({});

  const [rendered, setRendered] = useState(isOpen);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "fallback">(
    "loading"
  );
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [targetFov, setTargetFov] = useState<number>(() =>
    typeof window !== "undefined" && window.innerWidth < 768
      ? DEFAULT_FOV_MOBILE
      : DEFAULT_FOV_DESKTOP
  );

  const whatsappUrl = useMemo(
    () => buildInteriorWhatsAppUrl(paint, branch),
    [paint, branch]
  );

  const activeHotspot = useMemo(
    () => INTERIOR_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null,
    [activeHotspotId]
  );

  // Mount when opening; smoothly fade+zoom with GSAP on open and close
  useEffect(() => {
    if (isOpen) {
      setRendered(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!rendered || !overlayRef.current || !stageRef.current) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isOpen) {
      gsap.killTweensOf([overlayRef.current, stageRef.current]);
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: reduced ? 0.05 : 0.45,
          ease: "power2.out",
        }
      );
      gsap.fromTo(
        stageRef.current,
        { scale: 1.05 },
        {
          scale: 1,
          duration: reduced ? 0.05 : 0.6,
          ease: "power3.out",
        }
      );
    } else {
      gsap.killTweensOf([overlayRef.current, stageRef.current]);
      gsap.to(stageRef.current, {
        scale: 1.03,
        duration: reduced ? 0.05 : 0.35,
        ease: "power2.in",
      });
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: reduced ? 0.05 : 0.35,
        ease: "power2.in",
        onComplete: () => {
          setRendered(false);
          setActiveHotspotId(null);
        },
      });
    }
  }, [isOpen, rendered]);

  // Load 21:9 panorama texture (.jpeg then .jpg) with horizontal un-mirroring for BackSide cylinder
  useEffect(() => {
    if (!rendered) return;
    if (texture) {
      setLoadState("ready");
      return;
    }

    let cancelled = false;
    const loader = new THREE.TextureLoader();

    const tryCandidate = (index: number) => {
      if (index >= INTERIOR_IMAGE_CANDIDATES.length) {
        if (!cancelled) setLoadState("fallback");
        return;
      }

      loader.load(
        INTERIOR_IMAGE_CANDIDATES[index],
        (loaded) => {
          if (cancelled) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.wrapS = THREE.RepeatWrapping;
          loaded.wrapT = THREE.ClampToEdgeWrapping;
          // Un-mirror horizontally on BackSide cylinder so LHD steering wheel & TOYOTA read naturally
          loaded.repeat.x = -1;
          loaded.offset.x = 1;
          loaded.anisotropy = 8;
          loaded.needsUpdate = true;
          setTexture(loaded);
          setLoadState("ready");
        },
        undefined,
        () => {
          if (!cancelled) tryCandidate(index + 1);
        }
      );
    };

    setLoadState("loading");
    tryCandidate(0);

    return () => {
      cancelled = true;
    };
  }, [rendered, texture]);

  // Dispose texture on full unmount
  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  // Keyboard Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeHotspotId) {
          setActiveHotspotId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeHotspotId, onClose]);

  // Subtle mouse-wheel FOV zoom clamped strictly to keep distortion zero & borders hidden
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    setTargetFov((prev) =>
      Math.max(MIN_FOV, Math.min(MAX_FOV, prev + e.deltaY * 0.025))
    );
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!rendered || !el) return;
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [rendered, handleWheel]);

  const adjustFov = useCallback((delta: number) => {
    setTargetFov((prev) => Math.max(MIN_FOV, Math.min(MAX_FOV, prev + delta)));
  }, []);

  const handleBackgroundClick = useCallback(() => {
    setActiveHotspotId(null);
  }, []);

  if (!rendered) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Vista Interior 360° de Toyota Hilux 2027"
      className="fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden bg-[#0B0C0E] text-[#F5F6F8] select-none"
    >
      {/* Curved Panoramic Cockpit Stage */}
      <div
        ref={stageRef}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
      >
        {loadState !== "fallback" ? (
          <>
            <Canvas
              dpr={[1, 2]}
              camera={{
                // Seated LHD driver eye level centered on steering wheel, 12.3" cluster & road ahead
                position: INITIAL_CAMERA_POSITION,
                fov: targetFov,
                near: 0.05,
                far: 80,
              }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
              className="h-full w-full"
            >
              <InteriorPanoramaScene
                texture={texture}
                targetFov={targetFov}
                hotspotElementsRef={hotspotElementsRef}
                onBackgroundClick={handleBackgroundClick}
              />
            </Canvas>

            {/* Native Projected 3D Hotspots Overlay */}
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
              {INTERIOR_HOTSPOTS.map((hs) => {
                const isActive = activeHotspotId === hs.id;
                const Icon =
                  hs.icon === "multimedia"
                    ? Monitor
                    : hs.icon === "cluster"
                      ? Gauge
                      : SlidersHorizontal;

                return (
                  <div
                    key={hs.id}
                    ref={(node) => {
                      hotspotElementsRef.current[hs.id] = node;
                    }}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      opacity: 0,
                      willChange: "transform, opacity",
                    }}
                  >
                    <div className="relative flex items-center justify-center">
                      <button
                        type="button"
                        aria-expanded={isActive}
                        aria-label={`${hs.title}: ${hs.description}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHotspotId(isActive ? null : hs.id);
                        }}
                        className={`group relative flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EB0A1E] ${
                          isActive
                            ? "scale-110 border-white bg-[#EB0A1E] shadow-[0_0_24px_rgba(235,10,30,0.95)]"
                            : "border-white/75 bg-[#EB0A1E]/90 shadow-[0_0_16px_rgba(235,10,30,0.75)]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#EB0A1E]/60"
                        />
                        <span
                          aria-hidden="true"
                          className="relative h-2 w-2 rounded-full bg-white"
                        />
                      </button>

                      {/* Desktop anchored dark glassmorphism card right above hotspot */}
                      {isActive && (
                        <div
                          role="region"
                          aria-label={hs.title}
                          onClick={(e) => e.stopPropagation()}
                          className="pointer-events-auto absolute bottom-11 left-1/2 hidden w-72 -translate-x-1/2 rounded-2xl border border-white/15 bg-[#0B0C0E]/88 p-3.5 text-left text-[#F5F6F8] shadow-2xl backdrop-blur-xl md:block"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EB0A1E]/20 text-[#EB0A1E]">
                                <Icon
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </span>
                              <div>
                                <span className="block text-[9px] font-semibold tracking-[0.18em] text-[#EB0A1E] uppercase">
                                  {hs.badge}
                                </span>
                                <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wide text-[#F5F6F8]">
                                  {hs.title}
                                </h3>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveHotspotId(null)}
                              aria-label="Cerrar detalle"
                              className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#F5F6F8]/60 hover:bg-white/10 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="mt-2 text-[11px] leading-relaxed text-[#F5F6F8]/80">
                            {hs.description}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Elegant fallback if hilux_interior_360.jpeg/.jpg is unavailable */
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#1b1f28_0%,#0b0c0e_72%)] px-6 text-center">
            <div className="max-w-md rounded-2xl border border-white/10 bg-[#0B0C0E]/80 p-6 shadow-2xl backdrop-blur-xl">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EB0A1E]/40 bg-[#EB0A1E]/15 text-[#EB0A1E]">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-[family-name:var(--font-display)] text-base font-bold text-[#F5F6F8]">
                Cabina Hilux 2027 en preparación
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#F5F6F8]/70">
                No se encontró la textura panorámica{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">
                  public/images/hilux_interior_360.jpeg
                </code>
                .
              </p>
            </div>
          </div>
        )}

        {/* Loading indicator while panorama image decodes */}
        {loadState === "loading" && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-25 flex items-center justify-center bg-[#0B0C0E]/80 backdrop-blur-md"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0B0C0E]/85 px-5 py-3 shadow-2xl">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#EB0A1E]" />
              <span className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-[0.16em] text-[#F5F6F8] uppercase">
                Cargando Interior 360°...
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Subtle top/bottom cinematic scrims for HUD legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-32 bg-gradient-to-b from-[#0B0C0E]/80 via-[#0B0C0E]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-36 bg-gradient-to-t from-[#0B0C0E]/85 via-[#0B0C0E]/35 to-transparent"
      />

      {/* TOP HUD: Left Badge & Subtitle + Right Back Button */}
      <div className="pointer-events-none fixed inset-x-3 top-3 z-40 md:inset-x-6 md:top-5">
        <div className="mx-auto flex max-w-[1480px] items-start justify-between gap-3">
          <div className="pointer-events-auto flex flex-col gap-1 rounded-2xl border border-white/10 bg-[#0B0C0E]/75 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl md:px-4 md:py-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#EB0A1E]"
              />
              <span className="font-[family-name:var(--font-display)] text-[10px] font-bold tracking-[0.18em] text-[#F5F6F8] uppercase sm:text-xs">
                INTERIOR 360° · HILUX 2027 (LHD)
              </span>
            </div>
            <p className="text-[11px] text-[#F5F6F8]/70">
              Arrastrá para explorar la cabina
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-[#0B0C0E]/75 px-3.5 py-2.5 text-xs font-semibold tracking-wide text-[#F5F6F8] shadow-2xl backdrop-blur-xl transition-all hover:border-white/30 hover:bg-[#0B0C0E]/92 active:scale-[0.98] md:px-4"
          >
            <ArrowLeft
              className="h-4 w-4 text-[#EB0A1E]"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Volver al Exterior 3D</span>
            <span className="sm:hidden">Exterior 3D</span>
          </button>
        </div>
      </div>

      {/* BOTTOM HUD: Mobile Active Hotspot Card + Subtle FOV Zoom + WhatsApp CTA */}
      <div className="pointer-events-none fixed inset-x-3 bottom-3 z-40 md:inset-x-6 md:bottom-5">
        <div className="mx-auto flex max-w-[1480px] flex-col items-center gap-2.5">
          {activeHotspot && (
            <div
              role="region"
              aria-label={activeHotspot.title}
              className="pointer-events-auto w-full max-w-md rounded-2xl border border-white/15 bg-[#0B0C0E]/88 p-3.5 text-left shadow-2xl backdrop-blur-xl md:hidden"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="block text-[9px] font-semibold tracking-[0.18em] text-[#EB0A1E] uppercase">
                    {activeHotspot.badge}
                  </span>
                  <h3 className="font-[family-name:var(--font-display)] text-xs font-bold text-[#F5F6F8]">
                    {activeHotspot.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHotspotId(null)}
                  aria-label="Cerrar detalle"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#F5F6F8]/70 hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#F5F6F8]/80">
                {activeHotspot.description}
              </p>
            </div>
          )}

          <div className="flex w-full items-center justify-between gap-2 md:justify-center">
            <div
              role="group"
              aria-label="Zoom de cámara interior"
              className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-white/10 bg-[#0B0C0E]/75 p-1 shadow-2xl backdrop-blur-xl"
            >
              <button
                type="button"
                onClick={() => adjustFov(5)}
                disabled={targetFov >= MAX_FOV}
                aria-label="Alejar zoom"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#F5F6F8]/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="hidden px-1.5 text-[10px] font-medium tabular-nums text-[#F5F6F8]/65 sm:inline">
                {Math.round(targetFov)}°
              </span>
              <button
                type="button"
                onClick={() => adjustFov(-5)}
                disabled={targetFov <= MIN_FOV}
                aria-label="Acercar zoom"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#F5F6F8]/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto flex min-h-[46px] flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[#EB0A1E] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_30px_-8px_rgba(235,10,30,0.85)] transition-all hover:bg-[#ff1c31] active:scale-[0.98] sm:flex-none sm:px-5"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span className="flex flex-col text-left leading-tight">
                <span>Cotizar esta versión por WhatsApp</span>
                <span className="text-[10px] font-normal text-white/85">
                  Hilux 2027 · {paint.name} · {branch.name}
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
