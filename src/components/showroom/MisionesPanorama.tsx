"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { LightingMode } from "@/data/showroom";

const DAY_IMAGE_PATH = "/images/misiones_day.jpeg";
const NIGHT_IMAGE_PATH = "/images/misiones_night.jpg";

// Room & panoramic window dimensions (well outside maxDistance so OrbitControls never clips)
export const SHOWROOM_WINDOW_RADIUS = 16.5;
const EXTERIOR_DAY_RADIUS = 18.6;
const EXTERIOR_NIGHT_RADIUS = 18.35;
const GLASS_RADIUS = 16.42;
const MULLION_RADIUS = 16.45;
const MULLION_COUNT = 18; // Every 20 deg (~5.75m wide panoramic dealership glass bays)
const MULLION_HEIGHT = 8.8;

// Exact 16:9 natural scale around 360° cylinder:
// Circumference at R=18.5 is ~116.2m -> 6 mirrored repeats = 19.37m per panel -> 19.37 / 1.778 = 10.9m height
const PANORAMA_HEIGHT = 10.9;
const PANORAMA_CENTER_Y = 2.65; // Places river/ridge horizon cleanly right above Hilux roofline

interface MisionesPanoramaProps {
  lightingMode: LightingMode;
}

export function MisionesPanorama({ lightingMode }: MisionesPanoramaProps) {
  const [dayTex, setDayTex] = useState<THREE.Texture | null>(null);
  const [nightTex, setNightTex] = useState<THREE.Texture | null>(null);

  const nightMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const dayMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glassMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const mullionMeshRef = useRef<THREE.InstancedMesh>(null);

  // Load both matched Misiones panoramas once with MirroredRepeatWrapping for seamless 360° orbiting
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();

    const configurePanorama = (tex: THREE.Texture) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(6, 1);
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      return tex;
    };

    let loadedDay: THREE.Texture | null = null;
    let loadedNight: THREE.Texture | null = null;

    loader.load(DAY_IMAGE_PATH, (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      loadedDay = configurePanorama(tex);
      setDayTex(loadedDay);
    });

    loader.load(NIGHT_IMAGE_PATH, (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      loadedNight = configurePanorama(tex);
      setNightTex(loadedNight);
    });

    return () => {
      cancelled = true;
      loadedDay?.dispose();
      loadedNight?.dispose();
    };
  }, []);

  // Ensure materials recompile shaders with USE_MAP as soon as textures bind
  useEffect(() => {
    if (dayMatRef.current && dayTex) {
      dayMatRef.current.map = dayTex;
      dayMatRef.current.needsUpdate = true;
    }
  }, [dayTex]);

  useEffect(() => {
    if (nightMatRef.current && nightTex) {
      nightMatRef.current.map = nightTex;
      nightMatRef.current.needsUpdate = true;
    }
  }, [nightTex]);

  // Position all 18 slim architectural aluminum mullions around the 360° glass curtain wall in 1 draw call
  useEffect(() => {
    const mesh = mullionMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < MULLION_COUNT; i++) {
      const angle = (i / MULLION_COUNT) * Math.PI * 2 + Math.PI / MULLION_COUNT;
      dummy.position.set(
        Math.sin(angle) * MULLION_RADIUS,
        MULLION_HEIGHT / 2,
        Math.cos(angle) * MULLION_RADIUS
      );
      dummy.rotation.set(0, angle, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Smooth GSAP Day / Night exterior crossfade + subtle glass reflection shift
  useEffect(() => {
    const isNight = lightingMode === "night";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0.05 : 0.9;

    if (nightMatRef.current) {
      gsap.to(nightMatRef.current, {
        opacity: isNight ? 1 : 0,
        duration,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    }

    if (glassMatRef.current) {
      gsap.to(glassMatRef.current, {
        opacity: isNight ? 0.05 : 0.075,
        duration,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    }
  }, [lightingMode, nightTex]);

  // Balanced exterior luminance:
  // - Day slightly tempered so sunlit Misiones sky stays vivid without washing out white HUD text or triggering Bloom
  // - Night intentionally contained so Hilux 2027 silhouette & LED optics stay the clear focal hero
  const dayTint = useMemo(() => new THREE.Color("#dbe2ea"), []);
  const nightTint = useMemo(() => new THREE.Color("#6e7d94"), []);

  const isNight = lightingMode === "night";

  return (
    <group name="Misiones_Panoramic_Showroom_Window">
      {/* Exterior Day Misiones Panorama Cylinder (exact 16:9 ratio, horizon at Y=2.65m) */}
      {dayTex && (
        <mesh
          position={[0, PANORAMA_CENTER_Y, 0]}
          rotation={[0, 0.35, 0]}
          name="Misiones_Panorama_Day"
          renderOrder={-2}
        >
          <cylinderGeometry
            args={[
              EXTERIOR_DAY_RADIUS,
              EXTERIOR_DAY_RADIUS,
              PANORAMA_HEIGHT,
              72,
              1,
              true,
            ]}
          />
          <meshBasicMaterial
            ref={dayMatRef}
            map={dayTex}
            color={dayTint}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
            toneMapped
          />
        </mesh>
      )}

      {/* Exterior Night Misiones Panorama Cylinder (GSAP opacity crossfade) */}
      {nightTex && (
        <mesh
          position={[0, PANORAMA_CENTER_Y, 0]}
          rotation={[0, 0.35, 0]}
          name="Misiones_Panorama_Night"
          renderOrder={-1}
        >
          <cylinderGeometry
            args={[
              EXTERIOR_NIGHT_RADIUS,
              EXTERIOR_NIGHT_RADIUS,
              PANORAMA_HEIGHT,
              72,
              1,
              true,
            ]}
          />
          <meshBasicMaterial
            ref={nightMatRef}
            map={nightTex}
            color={nightTint}
            side={THREE.BackSide}
            transparent
            opacity={isNight ? 1 : 0}
            depthWrite={false}
            fog={false}
            toneMapped
          />
        </mesh>
      )}

      {/* Subtle Panoramic Showroom Glass Pane in front of exterior landscape */}
      <mesh
        position={[0, MULLION_HEIGHT / 2, 0]}
        name="Showroom_Window_Glass"
        renderOrder={0}
      >
        <cylinderGeometry
          args={[GLASS_RADIUS, GLASS_RADIUS, MULLION_HEIGHT, 64, 1, true]}
        />
        <meshStandardMaterial
          ref={glassMatRef}
          color={isNight ? "#0f172a" : "#dbeafe"}
          transparent
          opacity={isNight ? 0.05 : 0.075}
          roughness={0.08}
          metalness={0.22}
          envMapIntensity={isNight ? 0.5 : 0.72}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* Slim Matte Dark-Graphite Vertical Aluminum Mullions (18 panels, 1 draw call) */}
      <instancedMesh
        ref={mullionMeshRef}
        args={[undefined, undefined, MULLION_COUNT]}
        name="Showroom_Window_Mullions"
      >
        <boxGeometry args={[0.085, MULLION_HEIGHT, 0.16]} />
        <meshStandardMaterial
          color="#161920"
          roughness={0.5}
          metalness={0.65}
          envMapIntensity={0.6}
          fog={false}
        />
      </instancedMesh>

      {/* Low Architectural Base Plinth / Zócalo Inferior where the floor-to-ceiling glass rests */}
      <mesh position={[0, 0.14, 0]} name="Showroom_Window_Plinth">
        <cylinderGeometry
          args={[
            SHOWROOM_WINDOW_RADIUS,
            SHOWROOM_WINDOW_RADIUS,
            0.28,
            72,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          color="#15181f"
          roughness={0.62}
          metalness={0.42}
          side={THREE.BackSide}
          fog={false}
        />
      </mesh>

      {/* Crisp Dark Aluminum Top Cap on the Low Plinth */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.282, 0]}
        name="Showroom_Window_Plinth_Cap"
      >
        <ringGeometry
          args={[
            SHOWROOM_WINDOW_RADIUS - 0.16,
            SHOWROOM_WINDOW_RADIUS + 0.04,
            72,
          ]}
        />
        <meshStandardMaterial
          color="#1c2028"
          roughness={0.45}
          metalness={0.6}
          fog={false}
        />
      </mesh>

      {/* Upper Architectural Transom / Curtain Wall Header Beam */}
      <mesh
        position={[0, MULLION_HEIGHT - 0.18, 0]}
        name="Showroom_Window_Header"
      >
        <cylinderGeometry
          args={[
            SHOWROOM_WINDOW_RADIUS - 0.02,
            SHOWROOM_WINDOW_RADIUS - 0.02,
            0.36,
            72,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          color="#12151b"
          roughness={0.55}
          metalness={0.5}
          side={THREE.BackSide}
          fog={false}
        />
      </mesh>
    </group>
  );
}
