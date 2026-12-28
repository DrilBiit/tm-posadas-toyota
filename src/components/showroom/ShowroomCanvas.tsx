"use client";

import { useCallback, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import {
  CameraPresetId,
  LightingMode,
  PaintOption,
} from "@/data/showroom";
import { ShowroomScene, ZoomSignal } from "./ShowroomScene";

interface ShowroomCanvasProps {
  paint: PaintOption;
  isTailgateOpen: boolean;
  lightingMode: LightingMode;
  lightsOn: boolean;
  cameraPreset: CameraPresetId;
  cameraTrigger: number;
  zoomSignal?: ZoomSignal | null;
  onUserInteract?: () => void;
}

export function ShowroomCanvas({
  paint,
  isTailgateOpen,
  lightingMode,
  lightsOn,
  cameraPreset,
  cameraTrigger,
  zoomSignal,
  onUserInteract,
}: ShowroomCanvasProps) {
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProgress = useCallback((pct: number) => {
    setProgress(pct);
  }, []);

  const handleLoaded = useCallback(() => {
    setLoaded(true);
    setProgress(100);
  }, []);

  const handleError = useCallback((msg: string) => {
    setError(msg);
  }, []);

  return (
    <div
      className="relative h-full w-full"
      aria-label="Showroom 3D interactivo de Toyota Hilux 2027"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 36, near: 0.1, far: 100, position: [5.65, 0.96, 6.72] }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
      >
        <ShowroomScene
          paint={paint}
          isTailgateOpen={isTailgateOpen}
          lightingMode={lightingMode}
          lightsOn={lightsOn}
          cameraPreset={cameraPreset}
          cameraTrigger={cameraTrigger}
          zoomSignal={zoomSignal}
          onProgress={handleProgress}
          onLoaded={handleLoaded}
          onError={handleError}
          onUserInteract={onUserInteract}
        />
      </Canvas>

      {/* Subtle top-edge gradient scrim so white header/title typography stays crisp against sunlit Misiones sky */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          lightingMode === "night"
            ? "bg-[radial-gradient(circle_at_54%_48%,transparent_34%,rgba(11,12,14,0.62)_100%)]"
            : "bg-[linear-gradient(180deg,rgba(11,12,14,0.52)_0%,rgba(11,12,14,0.16)_24%,transparent_52%,rgba(11,12,14,0.28)_100%)]"
        }`}
      />

      {/* Sleek loading overlay while Draco GLB decodes */}
      {!loaded && !error && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B0C0E]/85 backdrop-blur-md"
        >
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#EB0A1E]" />
              <span className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-[0.26em] text-[#F5F6F8]/80 uppercase">
                TM S.A. · TOYOTA MISIONES
              </span>
            </div>
            <p className="font-[family-name:var(--font-display)] text-xl font-medium tracking-tight text-[#F5F6F8]">
              Preparando Hilux 2027 3D
            </p>
            <div className="h-1 w-52 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#EB0A1E] transition-all duration-300"
                style={{ width: `${Math.max(12, progress)}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-[#F5F6F8]/55">
              Decodificando malla Draco · {progress}%
            </span>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="absolute inset-0 z-20 flex items-center justify-center bg-[#0B0C0E]/90 p-6"
        >
          <div className="tm-glass max-w-md rounded-2xl p-6 text-center">
            <p className="text-sm font-semibold text-[#EB0A1E]">
              No pudimos cargar el showroom 3D
            </p>
            <p className="mt-2 text-xs text-[#F5F6F8]/75">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
