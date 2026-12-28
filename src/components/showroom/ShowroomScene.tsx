"use client";

import React, {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import {
  CAMERA_PRESETS,
  CameraPresetId,
  LightingMode,
  PaintOption,
} from "@/data/showroom";
import { HiluxModel, OpticAnchors } from "./HiluxModel";
import {
  MisionesPanorama,
  SHOWROOM_WINDOW_RADIUS,
} from "./MisionesPanorama";
import {
  createArchitecturalFloorTextures,
  createChassisOcclusionTexture,
  createRadialGlowTexture,
} from "./showroomTextures";

interface SafeBoundaryState {
  hasError: boolean;
}

class SceneEffectBoundary extends Component<
  { children: React.ReactNode },
  SafeBoundaryState
> {
  state: SafeBoundaryState = { hasError: false };
  static getDerivedStateFromError(): SafeBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const DEFAULT_OPTICS: OpticAnchors = {
  frontLeft: [0.651, 1.127, 2.516],
  frontRight: [-0.651, 1.127, 2.516],
  rearLeft: [0.777, 1.074, -2.642],
  rearRight: [-0.777, 1.074, -2.642],
};

export interface ZoomSignal {
  direction: "in" | "out";
  seq: number;
}

interface ShowroomSceneProps {
  paint: PaintOption;
  isTailgateOpen: boolean;
  lightingMode: LightingMode;
  lightsOn: boolean;
  cameraPreset: CameraPresetId;
  cameraTrigger: number;
  zoomSignal?: ZoomSignal | null;
  onProgress?: (percent: number) => void;
  onLoaded?: () => void;
  onError?: (message: string) => void;
  onUserInteract?: () => void;
}

export function ShowroomScene({
  paint,
  isTailgateOpen,
  lightingMode,
  lightsOn,
  cameraPreset,
  cameraTrigger,
  zoomSignal,
  onProgress,
  onLoaded,
  onError,
  onUserInteract,
}: ShowroomSceneProps) {
  const { camera, size, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const cameraTweensRef = useRef<gsap.core.Tween[]>([]);
  const hasMountedCameraRef = useRef(false);

  const [optics, setOptics] = useState<OpticAnchors>(DEFAULT_OPTICS);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  // Forward directional headlight SpotLights + targets (never shining backward onto grille/body)
  const frontSpotLeftRef = useRef<THREE.SpotLight>(null);
  const frontSpotRightRef = useRef<THREE.SpotLight>(null);
  const frontTargetLeft = useMemo(() => new THREE.Object3D(), []);
  const frontTargetRight = useMemo(() => new THREE.Object3D(), []);

  // Soft floor glow decals (strictly ahead of front headlights & behind rear taillights — never touching paint)
  const rearGlowLeftMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rearGlowRightMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const frontBeamLeftMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const frontBeamRightMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // Procedural architectural PBR textures (zero external network fetches, fast on 375px mobile)
  const floorTextures = useMemo(() => createArchitecturalFloorTextures(), []);
  const chassisAoTex = useMemo(() => createChassisOcclusionTexture(), []);
  const rearGlowTexture = useMemo(
    () =>
      createRadialGlowTexture(
        "rgba(235, 16, 30, 0.95)",
        "rgba(180, 10, 20, 0.32)"
      ),
    []
  );
  const frontBeamTexture = useMemo(
    () =>
      createRadialGlowTexture(
        "rgba(220, 238, 255, 0.85)",
        "rgba(190, 222, 255, 0.28)"
      ),
    []
  );
  // Subtle radial delivery-bay floor halo under the Hilux (#1A1D24 -> #0B0C0E)
  const floorHaloTexture = useMemo(
    () =>
      createRadialGlowTexture(
        "rgba(42, 48, 60, 0.92)",
        "rgba(26, 29, 36, 0.42)"
      ),
    []
  );

  useEffect(() => {
    return () => {
      floorTextures?.dispose();
      chassisAoTex?.dispose();
      rearGlowTexture?.dispose();
      frontBeamTexture?.dispose();
      floorHaloTexture?.dispose();
    };
  }, [
    floorTextures,
    chassisAoTex,
    rearGlowTexture,
    frontBeamTexture,
    floorHaloTexture,
  ]);

  const handleOpticsReady = useCallback((measured: OpticAnchors) => {
    setOptics(measured);
  }, []);

  // Sync SpotLight targets whenever measured optic coordinates update
  useEffect(() => {
    frontTargetLeft.position.set(
      optics.frontLeft[0] * 1.35,
      0.0,
      optics.frontLeft[2] + 5.8
    );
    frontTargetLeft.updateMatrixWorld();

    frontTargetRight.position.set(
      optics.frontRight[0] * 1.35,
      0.0,
      optics.frontRight[2] + 5.8
    );
    frontTargetRight.updateMatrixWorld();

    if (frontSpotLeftRef.current) {
      frontSpotLeftRef.current.target = frontTargetLeft;
    }
    if (frontSpotRightRef.current) {
      frontSpotRightRef.current.target = frontTargetRight;
    }
  }, [optics, frontTargetLeft, frontTargetRight]);

  const isMobile = size.width < 768;
  const minDistance = 3.8;
  const maxDistance = isMobile ? 14.8 : 11.5;

  // Allow vertical page scroll on touchscreens while keeping horizontal 360° orbit
  // and enable optional zoom ONLY when Ctrl / Meta is held with the mouse wheel.
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    dom.style.touchAction = "pan-y";

    const handleCtrlWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      const controls = controlsRef.current;
      if (!controls) return;

      e.preventDefault();
      cameraTweensRef.current.forEach((t) => t.kill());
      cameraTweensRef.current = [];
      onUserInteract?.();

      const offset = camera.position.clone().sub(controls.target);
      const currentDist = offset.length();
      if (currentDist < 0.001) return;

      const factor = e.deltaY > 0 ? 1.1 : 0.9;
      const nextDist = THREE.MathUtils.clamp(
        currentDist * factor,
        minDistance,
        maxDistance
      );

      offset.normalize().multiplyScalar(nextDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    };

    dom.addEventListener("wheel", handleCtrlWheel, { passive: false });
    return () => {
      dom.removeEventListener("wheel", handleCtrlWheel);
    };
  }, [gl, camera, minDistance, maxDistance, onUserInteract]);

  // Smooth GSAP dolly when user clicks discrete + / - zoom buttons
  useEffect(() => {
    if (!zoomSignal || zoomSignal.seq === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    cameraTweensRef.current.forEach((t) => t.kill());
    cameraTweensRef.current = [];
    onUserInteract?.();

    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    if (currentDist < 0.001) return;

    const factor = zoomSignal.direction === "in" ? 0.82 : 1.22;
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      minDistance,
      maxDistance
    );
    const nextPos = controls.target
      .clone()
      .add(offset.normalize().multiplyScalar(nextDist));

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tween = gsap.to(camera.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration: reduced ? 0.05 : 0.42,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: () => controls.update(),
    });

    cameraTweensRef.current = [tween];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomSignal?.seq]);

  // Keep horizontal framing generous on narrow portrait screens (e.g. 375px mobile)
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isMobile ? 48 : 36;
      if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }
  }, [camera, isMobile]);

  // Responsive framing distance & target so 375px mobile fits full truck bumper-to-bumper
  const getFramedPreset = (presetId: CameraPresetId) => {
    const base = CAMERA_PRESETS[presetId];
    if (!isMobile) return base;
    const scale = presetId === "side" ? 1.85 : 1.72;
    return {
      position: [
        base.position[0] * scale,
        base.position[1] * 1.12 + 0.18,
        base.position[2] * scale,
      ] as [number, number, number],
      target: [0, 0.48, 0] as [number, number, number],
    };
  };

  // Smooth GSAP camera glide when preset changes (and instant on first mount)
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const { position, target } = getFramedPreset(cameraPreset);

    cameraTweensRef.current.forEach((t) => t.kill());
    cameraTweensRef.current = [];

    if (!hasMountedCameraRef.current) {
      hasMountedCameraRef.current = true;
      camera.position.set(position[0], position[1], position[2]);
      controls.target.set(target[0], target[1], target[2]);
      controls.update();
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0.05 : 1.15;

    const posTween = gsap.to(camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration,
      ease: "power3.inOut",
      overwrite: "auto",
    });

    const targetTween = gsap.to(controls.target, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration,
      ease: "power3.inOut",
      overwrite: "auto",
      onUpdate: () => controls.update(),
    });

    cameraTweensRef.current = [posTween, targetTween];

    return () => {
      posTween.kill();
      targetTween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraPreset, cameraTrigger, isMobile]);

  // Animate Day / Night studio rig and tone mapping exposure
  useEffect(() => {
    const isNight = lightingMode === "night";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0.05 : 0.85;

    gsap.to(gl, {
      toneMappingExposure: isNight ? 1.0 : 1.1,
      duration,
      ease: "power2.inOut",
    });

    if (keyLightRef.current) {
      gsap.to(keyLightRef.current, {
        intensity: isNight ? 0.72 : 2.15,
        duration,
        ease: "power2.inOut",
      });
    }
    if (fillLightRef.current) {
      gsap.to(fillLightRef.current, {
        intensity: isNight ? 0.36 : 1.05,
        duration,
        ease: "power2.inOut",
      });
    }
    if (rimLightRef.current) {
      gsap.to(rimLightRef.current, {
        intensity: isNight ? 1.15 : 1.1,
        duration,
        ease: "power2.inOut",
      });
    }
  }, [lightingMode, gl]);

  // Animate directional front SpotLights and floor glow decals smoothly via lightsOn
  useEffect(() => {
    const isNight = lightingMode === "night";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0.05 : 0.65;

    const spotIntensity = lightsOn ? (isNight ? 32 : 8) : 0;
    const frontFloorOpacity = lightsOn ? (isNight ? 0.42 : 0.14) : 0;
    const rearFloorOpacity = lightsOn ? (isNight ? 0.48 : 0.15) : 0;

    [frontSpotLeftRef.current, frontSpotRightRef.current].forEach((spot) => {
      if (spot) {
        gsap.to(spot, {
          intensity: spotIntensity,
          duration,
          ease: "power2.inOut",
          overwrite: "auto",
        });
      }
    });

    [frontBeamLeftMatRef.current, frontBeamRightMatRef.current].forEach(
      (mat) => {
        if (mat) {
          gsap.to(mat, {
            opacity: frontFloorOpacity,
            duration,
            ease: "power2.inOut",
            overwrite: "auto",
          });
        }
      }
    );

    [rearGlowLeftMatRef.current, rearGlowRightMatRef.current].forEach(
      (mat) => {
        if (mat) {
          gsap.to(mat, {
            opacity: rearFloorOpacity,
            duration,
            ease: "power2.inOut",
            overwrite: "auto",
          });
        }
      }
    );
  }, [lightsOn, lightingMode]);

  const handleOrbitStart = () => {
    cameraTweensRef.current.forEach((t) => t.kill());
    cameraTweensRef.current = [];
    onUserInteract?.();
  };

  const isNight = lightingMode === "night";

  return (
    <>
      <color attach="background" args={[isNight ? "#08090C" : "#6c89a6"]} />
      {/* Keep fog subtle and far behind the showroom glass so Misiones stays crisp */}
      <fog attach="fog" args={[isNight ? "#08090C" : "#3a4552", 26, 48]} />

      {/* Bespoke Studio Delivery Bay Environment with Overhead Ceiling Softbox Lightformers */}
      <SceneEffectBoundary key={lightingMode}>
        <Environment
          resolution={512}
          frames={1}
          environmentIntensity={isNight ? 0.72 : 1.05}
        >
          {isNight ? (
            <>
              {/* Nocturnal delivery bay: sleek minimal ceiling LED accent & obsidian rim */}
              <Lightformer
                form="rect"
                intensity={1.35}
                color="#c8d8ec"
                position={[0, 6.2, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[2.2, 9.5, 1]}
              />
              <Lightformer
                form="rect"
                intensity={0.55}
                color="#7c93b5"
                position={[8, 2.6, 2]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[12, 1.8, 1]}
              />
              <Lightformer
                form="rect"
                intensity={0.5}
                color="#64748b"
                position={[-8, 2.6, -1]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[12, 1.8, 1]}
              />
              {/* Whisper-subtle Toyota red architectural accent strip on far rear bay wall */}
              <Lightformer
                form="rect"
                intensity={0.45}
                color="#eb0a1e"
                position={[0, 2.2, -10]}
                rotation={[0, 0, 0]}
                scale={[6, 0.25, 1]}
              />
              <Lightformer
                form="ring"
                intensity={0.35}
                color="#1e293b"
                position={[0, -3, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[16, 16, 1]}
              />
            </>
          ) : (
            <>
              {/* Official Toyota Showroom Delivery Bay: 3 crisp overhead rectangular ceiling light panels */}
              <Lightformer
                form="rect"
                intensity={3.1}
                color="#f7f9fc"
                position={[0, 6.2, 0.2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[2.4, 9.2, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.45}
                color="#eef3fa"
                position={[3.6, 6.0, 0.2]}
                rotation={[Math.PI / 2, 0.14, 0]}
                scale={[1.5, 8.8, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.45}
                color="#fff6ec"
                position={[-3.6, 6.0, 0.2]}
                rotation={[Math.PI / 2, -0.14, 0]}
                scale={[1.5, 8.8, 1]}
              />
              {/* Wide architectural showroom softwalls for silky continuous door/fender horizon reflection */}
              <Lightformer
                form="rect"
                intensity={1.15}
                color="#e5eaf2"
                position={[9.5, 2.6, 1.5]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[16, 3.2, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.05}
                color="#dce3ee"
                position={[-9.5, 2.6, 1.5]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[16, 3.2, 1]}
              />
              {/* Warm architectural showroom glass-facade fill ahead */}
              <Lightformer
                form="rect"
                intensity={1.25}
                color="#fff2e2"
                position={[3, 2.8, 10]}
                rotation={[0, Math.PI, 0]}
                scale={[12, 3.6, 1]}
              />
              <Lightformer
                form="rect"
                intensity={0.85}
                color="#cfd8e6"
                position={[-2, 2.8, -10]}
                rotation={[0, 0, 0]}
                scale={[12, 3.2, 1]}
              />
              {/* Architectural concrete floor bounce under-fill */}
              <Lightformer
                form="rect"
                intensity={0.45}
                color="#3b4250"
                position={[0, -3.5, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[22, 22, 1]}
              />
            </>
          )}
        </Environment>
      </SceneEffectBoundary>

      {/* Floor-to-ceiling panoramic showroom window looking out over Misiones (Day / Night crossfade) */}
      <MisionesPanorama lightingMode={lightingMode} />

      {/* Sculpted automotive studio lights */}
      <ambientLight intensity={isNight ? 0.14 : 0.32} />
      <hemisphereLight
        args={[
          isNight ? "#2b384c" : "#eef2f8",
          isNight ? "#08090c" : "#2c3340",
          isNight ? 0.32 : 0.72,
        ]}
      />

      {/* Key directional light */}
      <directionalLight
        ref={keyLightRef}
        position={[6.5, 8.8, 6.0]}
        intensity={isNight ? 0.72 : 2.15}
        color={isNight ? "#cbd5e1" : "#fff7ee"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />

      {/* Soft architectural cool fill */}
      <directionalLight
        ref={fillLightRef}
        position={[-6.2, 4.8, 3.2]}
        intensity={isNight ? 0.36 : 1.05}
        color={isNight ? "#60a5fa" : "#dce8f8"}
      />

      {/* High rear rim light sculpting roofline without spotting vertical tailgate */}
      <directionalLight
        ref={rimLightRef}
        position={[-4.5, 7.5, -7.5]}
        intensity={isNight ? 1.15 : 1.1}
        color={isNight ? "#94a3b8" : "#f5efe6"}
      />

      {/* Forward-only SpotLights mounted cleanly ahead of each real front optic */}
      <primitive object={frontTargetLeft} />
      <primitive object={frontTargetRight} />

      <spotLight
        ref={frontSpotLeftRef}
        position={[
          optics.frontLeft[0],
          optics.frontLeft[1] - 0.05,
          optics.frontLeft[2] + 0.16,
        ]}
        angle={0.48}
        penumbra={0.8}
        distance={10.5}
        decay={1.55}
        intensity={lightsOn ? (isNight ? 32 : 8) : 0}
        color="#e2f1ff"
      />
      <spotLight
        ref={frontSpotRightRef}
        position={[
          optics.frontRight[0],
          optics.frontRight[1] - 0.05,
          optics.frontRight[2] + 0.16,
        ]}
        angle={0.48}
        penumbra={0.8}
        distance={10.5}
        decay={1.55}
        intensity={lightsOn ? (isNight ? 32 : 8) : 0}
        color="#e2f1ff"
      />

      {/* Soft headlight beam floor pools strictly AHEAD of the front optics (+Z) */}
      {frontBeamTexture && (
        <>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[
              optics.frontLeft[0] * 1.18,
              0.004,
              optics.frontLeft[2] + 2.35,
            ]}
            renderOrder={3}
          >
            <planeGeometry args={[1.9, 4.2]} />
            <meshBasicMaterial
              ref={frontBeamLeftMatRef}
              map={frontBeamTexture}
              transparent
              opacity={lightsOn ? (isNight ? 0.42 : 0.14) : 0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[
              optics.frontRight[0] * 1.18,
              0.004,
              optics.frontRight[2] + 2.35,
            ]}
            renderOrder={3}
          >
            <planeGeometry args={[1.9, 4.2]} />
            <meshBasicMaterial
              ref={frontBeamRightMatRef}
              map={frontBeamTexture}
              transparent
              opacity={lightsOn ? (isNight ? 0.42 : 0.14) : 0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Soft crimson taillight floor glow decals strictly BEHIND each rear optic (-Z, never on tailgate) */}
      {rearGlowTexture && (
        <>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[
              optics.rearLeft[0] + 0.04,
              0.004,
              optics.rearLeft[2] - 0.82,
            ]}
            renderOrder={3}
          >
            <planeGeometry args={[1.65, 1.55]} />
            <meshBasicMaterial
              ref={rearGlowLeftMatRef}
              map={rearGlowTexture}
              transparent
              opacity={lightsOn ? (isNight ? 0.48 : 0.15) : 0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[
              optics.rearRight[0] - 0.04,
              0.004,
              optics.rearRight[2] - 0.82,
            ]}
            renderOrder={3}
          >
            <planeGeometry args={[1.65, 1.55]} />
            <meshBasicMaterial
              ref={rearGlowRightMatRef}
              map={rearGlowTexture}
              transparent
              opacity={lightsOn ? (isNight ? 0.48 : 0.15) : 0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Main 3D Toyota Hilux 2027 */}
      <HiluxModel
        paint={paint}
        isTailgateOpen={isTailgateOpen}
        lightingMode={lightingMode}
        lightsOn={lightsOn}
        onOpticsReady={handleOpticsReady}
        onProgress={onProgress}
        onLoaded={onLoaded}
        onError={onError}
      />

      {/* Dark Satin Polished-Concrete Showroom Floor (#16181c, roughness 0.35, metalness 0.25) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        name="Showroom_Floor"
      >
        <circleGeometry args={[SHOWROOM_WINDOW_RADIUS + 0.05, 72]} />
        <meshStandardMaterial
          color={isNight ? "#111317" : "#16181c"}
          map={floorTextures?.map ?? null}
          roughnessMap={floorTextures?.roughnessMap ?? null}
          bumpMap={floorTextures?.bumpMap ?? null}
          bumpScale={0.004}
          roughness={isNight ? 0.32 : 0.35}
          metalness={0.25}
          envMapIntensity={isNight ? 0.9 : 0.78}
        />
      </mesh>

      {/* Subtle radial studio floor halo under the Hilux (#1A1D24 fading into #0B0C0E) */}
      {floorHaloTexture && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.0009, 0.04]}
          renderOrder={0}
        >
          <planeGeometry args={[11.5, 11.5]} />
          <meshBasicMaterial
            map={floorHaloTexture}
            transparent
            opacity={isNight ? 0.65 : 0.42}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Whisper-subtle automotive turntable hairline accent (Toyota red in Night, hairline steel in Day) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0012, 0]}>
        <ringGeometry args={[3.62, 3.645, 96]} />
        <meshBasicMaterial
          color={isNight ? "#eb0a1e" : "#ffffff"}
          transparent
          opacity={isNight ? 0.34 : 0.06}
        />
      </mesh>

      {/* Deep under-chassis ambient occlusion shadow for real 2-ton visual weight */}
      {chassisAoTex && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.0016, 0.06]}
          renderOrder={1}
        >
          <planeGeometry args={[2.35, 5.45]} />
          <meshBasicMaterial
            map={chassisAoTex}
            transparent
            opacity={isNight ? 0.62 : 0.52}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Soft grounded contact shadows tightly hugging all 4 tires & lower chassis */}
      <ContactShadows
        position={[0, 0.0024, 0]}
        opacity={isNight ? 0.92 : 0.82}
        scale={9.6}
        blur={2.1}
        far={2.8}
        resolution={512}
        color="#040507"
      />

      {/* Selective Bloom strictly on toneMapped=false emissive optics (>1.15 luminance) */}
      <SceneEffectBoundary>
        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.15}
            luminanceSmoothing={0.2}
            intensity={0.4}
            radius={0.62}
          />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </SceneEffectBoundary>

      {/* Cinematic weighted OrbitControls: zoom disabled on plain wheel so page scroll always flows smoothly */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.045}
        rotateSpeed={0.62}
        minDistance={minDistance}
        maxDistance={maxDistance}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2 - 0.055}
        onStart={handleOrbitStart}
      />
    </>
  );
}
