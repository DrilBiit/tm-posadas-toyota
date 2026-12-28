"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Camera,
  Check,
  Compass,
  Eye,
  Lightbulb,
  MessageCircle,
  Moon,
  SlidersHorizontal,
  Sun,
  Truck,
} from "lucide-react";
import {
  BRANCH_OPTIONS,
  CameraPresetId,
  LightingMode,
  PAINT_OPTIONS,
  PaintOption,
} from "@/data/showroom";
import {
  NewVehicleModel,
  TMSA_BRANCHES,
  TMSA_WHATSAPP_NUMBER,
  TmsaBranchId,
} from "@/data/tmsa";

const ShowroomCanvas = dynamic(
  () =>
    import("@/components/showroom/ShowroomCanvas").then(
      (mod) => mod.ShowroomCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0B0C0E]">
        <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-[#F5F6F8]/65 uppercase">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#EB0A1E]" />
          <span>Cargando visor 3D...</span>
        </div>
      </div>
    ),
  }
);

const Interior360Viewer = dynamic(
  () =>
    import("@/components/showroom/Interior360Viewer").then(
      (mod) => mod.Interior360Viewer
    ),
  { ssr: false }
);

interface ModelConfiguratorProps {
  model: NewVehicleModel;
  selectedBranch: TmsaBranchId;
}

type AngleId = "front-34" | "side" | "rear" | "interior";

interface AngleOption {
  id: AngleId;
  label: string;
  shortLabel: string;
  cameraPreset?: CameraPresetId;
  viewMode: "exterior" | "interior";
}

const ANGLE_OPTIONS: AngleOption[] = [
  {
    id: "front-34",
    label: "3/4 Frente",
    shortLabel: "3/4 Frente",
    cameraPreset: "hero",
    viewMode: "exterior",
  },
  {
    id: "side",
    label: "Perfil Lateral",
    shortLabel: "Lateral",
    cameraPreset: "side",
    viewMode: "exterior",
  },
  {
    id: "rear",
    label: "Vista Trasera",
    shortLabel: "Trasera",
    cameraPreset: "rear",
    viewMode: "exterior",
  },
  {
    id: "interior",
    label: "Cabina Interior",
    shortLabel: "Interior",
    viewMode: "interior",
  },
];

interface ColorFamily {
  label: string;
  ids: string[];
}

const COLOR_FAMILIES: ColorFamily[] = [
  {
    label: "Esenciales",
    ids: ["blanco-perlado", "super-blanco", "plata-metalizado"],
  },
  {
    label: "Metálicos",
    ids: ["gris-ceniza", "negro-mica"],
  },
  {
    label: "Especiales",
    ids: ["rojo-metalizado"],
  },
];

// Subtle visual studio tuning per paint for 2D models when dedicated color renders are not yet present
const COLOR_STAGE_STYLES: Record<
  string,
  { glow: string; filter: string }
> = {
  "blanco-perlado": {
    glow: "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(229,228,223,0.16) 0%, transparent 72%)",
    filter: "brightness(1.04) contrast(1.02) saturate(0.95)",
  },
  "super-blanco": {
    glow: "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(242,243,245,0.18) 0%, transparent 72%)",
    filter: "brightness(1.07) contrast(1.03) saturate(0.92)",
  },
  "plata-metalizado": {
    glow: "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(168,173,179,0.18) 0%, transparent 72%)",
    filter: "brightness(1.01) contrast(1.05) saturate(0.9)",
  },
  "gris-ceniza": {
    glow: "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(112,120,132,0.2) 0%, transparent 72%)",
    filter: "brightness(0.93) contrast(1.08) saturate(0.92)",
  },
  "negro-mica": {
    glow: "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(255,255,255,0.09) 0%, transparent 70%)",
    filter: "brightness(0.84) contrast(1.14) saturate(0.95)",
  },
  "rojo-metalizado": {
    glow: "radial-gradient(ellipse 68% 55% at 50% 48%, rgba(235,10,30,0.22) 0%, transparent 72%)",
    filter: "brightness(0.98) contrast(1.06) saturate(1.12)",
  },
};

function getModelVersions(model: NewVehicleModel): string[] {
  switch (model.slug) {
    case "hilux":
      return ["Cabina Doble 4x4", "Cabina Doble 4x2", "Toyota Plan 70/30", "Toyota Plan 100%"];
    case "hilux-gr-sport":
      return ["GR Sport V6", "GR Sport Diésel"];
    case "sw4":
      return ["4x4 Automática", "Consultar versiones disponibles"];
    case "corolla":
      return ["2.0 XLI CVT", "Consultar gama completa"];
    case "corolla-hybrid":
      return ["Híbrido 1.8L eCVT", "Equipamiento TSS"];
    case "corolla-cross":
      return ["Híbrida 1.8L eCVT", "Dynamic Force 2.0L CVT", "Toyota Plan 70/30"];
    case "yaris-hatchback":
      return ["XS CVT 5 Puertas", "Toyota Plan 70/30", "Toyota Plan 100%"];
    case "yaris-cross":
      return ["XEI HEV 1.5 eCVT Flex", "XLI 1.5 CVT Flex"];
    case "rav4":
      return ["Híbrida AWD (222 CV)", "Híbrida 4×2 (218 CV)"];
    case "c-hr-hibrida":
      return ["Híbrida 1.8L eCVT (122 CV)"];
    case "land-cruiser-prado":
      return ["Todo Terreno 4x4", "Consultar disponibilidad"];
    case "hiace":
      return ["Furgón L2 H2 2.8 TDI", "Minibus (con TSS)"];
    default:
      return ["Versión Estándar"];
  }
}

interface ConfiguratorImageStageProps {
  model: NewVehicleModel;
  paint: PaintOption;
  angle: AngleOption;
}

function ConfiguratorImageStage({
  model,
  paint,
  angle,
}: ConfiguratorImageStageProps) {
  const prefersReducedMotion = useReducedMotion();

  // Try dedicated color/angle image first, then gracefully fall back to base model image, then studio fallback
  const candidates = useMemo(() => {
    if (angle.id === "interior") {
      return [
        `/images/modelos/${model.slug}/interior.webp`,
        `/images/modelos/${model.slug}.webp`,
      ];
    }
    return [
      `/images/modelos/${model.slug}/${paint.id}.webp`,
      `/images/modelos/${model.slug}.webp`,
    ];
  }, [model.slug, paint.id, angle.id]);

  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [candidates]);

  const currentSrc = candidates[candidateIdx];
  const isUsingDedicatedAsset = candidateIdx === 0;
  const stageStyle =
    COLOR_STAGE_STYLES[paint.id] ?? COLOR_STAGE_STYLES["gris-ceniza"];

  const angleTransformClass =
    angle.id === "side"
      ? "scale-[1.06]"
      : angle.id === "rear"
        ? "scale-[1.03] -scale-x-100"
        : angle.id === "interior"
          ? "scale-[1.12]"
          : "scale-100";

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#1B1F29_0%,#101218_58%,#0B0C0E_100%)]">
      {/* Studio color-reactive ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{ background: stageStyle.glow }}
      />

      {/* Studio floor reflection plane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-1/2 h-10 w-[68%] -translate-x-1/2 rounded-full bg-black/75 blur-2xl"
      />

      {/* Top Left Studio Watermark */}
      <div className="pointer-events-none absolute top-4 left-5 z-10 flex items-center gap-2.5">
        <span
          className="h-3 w-3 rounded-full border border-white/40 shadow-sm"
          style={{ backgroundColor: paint.hex }}
        />
        <span className="text-[11px] font-semibold tracking-[0.18em] text-[#F5F6F8]/80 uppercase">
          {paint.name} · {angle.label}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${model.slug}-${paint.id}-${angle.id}`}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className={
            isUsingDedicatedAsset
              ? "relative h-full w-full"
              : "relative h-[78%] w-[88%]"
          }
        >
          {currentSrc ? (
            <Image
              src={currentSrc}
              alt={`Toyota ${model.name} — ${paint.name} (${angle.label})`}
              fill
              sizes="(max-width: 1024px) 100vw, 72vw"
              unoptimized
              onError={() => setCandidateIdx((prev) => prev + 1)}
              style={
                !isUsingDedicatedAsset && angle.id !== "interior"
                  ? { filter: stageStyle.filter }
                  : undefined
              }
              className={`${
                isUsingDedicatedAsset
                  ? "object-cover object-center"
                  : "object-contain drop-shadow-[0_32px_48px_rgba(0,0,0,0.8)]"
              } transition-transform duration-500 ${angleTransformClass}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] px-6 text-center">
              <span
                className="h-10 w-10 rounded-full border border-white/30 shadow-lg"
                style={{ backgroundColor: paint.hex }}
              />
              <span className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#F5F6F8]">
                Toyota {model.name}
              </span>
              <span className="mt-1 text-xs font-medium tracking-[0.2em] text-[#F5F6F8]/55 uppercase">
                {paint.name} · {angle.label}
              </span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function ModelConfigurator({
  model,
  selectedBranch,
}: ModelConfiguratorProps) {
  const isHilux = model.slug === "hilux";
  const versions = useMemo(() => getModelVersions(model), [model]);

  const [selectedPaint, setSelectedPaint] = useState<PaintOption>(
    PAINT_OPTIONS[0]
  );
  const [selectedVersion, setSelectedVersion] = useState<string>(versions[0]);
  const [activeAngleId, setActiveAngleId] = useState<AngleId>("front-34");

  // Hilux 3D live controls
  const [isTailgateOpen, setIsTailgateOpen] = useState(false);
  const [lightingMode, setLightingMode] = useState<LightingMode>("day");
  const [lightsOn, setLightsOn] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("hero");
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [interior360Open, setInterior360Open] = useState(false);

  // Keep selectedVersion in sync if navigating between models
  useEffect(() => {
    setSelectedVersion(versions[0]);
    setActiveAngleId("front-34");
  }, [versions]);

  const branch = TMSA_BRANCHES[selectedBranch];
  const showroomBranch = BRANCH_OPTIONS[selectedBranch];
  const activeAngle =
    ANGLE_OPTIONS.find((a) => a.id === activeAngleId) ?? ANGLE_OPTIONS[0];

  const handleSelectAngle = (angle: AngleOption) => {
    setActiveAngleId(angle.id);
    if (isHilux) {
      if (angle.id === "interior") {
        setInterior360Open(true);
      } else if (angle.cameraPreset) {
        setCameraPreset(angle.cameraPreset);
        setCameraTrigger((c) => c + 1);
      }
    }
  };

  const toggleDayNight = () => {
    setLightingMode((prev) => {
      const next = prev === "day" ? "night" : "day";
      if (next === "night") setLightsOn(true);
      return next;
    });
  };

  const whatsappConfigUrl = useMemo(() => {
    const text = `Hola! Quiero cotizar esta configuración: Toyota ${model.name} · Color: ${selectedPaint.name} (${selectedPaint.finish}) · Versión: ${selectedVersion} · Sucursal: ${branch.name}`;
    return `https://api.whatsapp.com/send?phone=${TMSA_WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`;
  }, [model.name, selectedPaint.name, selectedPaint.finish, selectedVersion, branch.name]);

  return (
    <section
      id="configurador"
      aria-labelledby="configurator-heading"
      className="relative border-t border-white/[0.08] bg-[#0B0C0E] px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#F5F6F8]/80 uppercase">
              <SlidersHorizontal
                className="h-3 w-3 text-[#EB0A1E]"
                aria-hidden="true"
              />
              <span>Configurador Visual · {isHilux ? "3D Interactivo" : "Estudio"}</span>
            </div>
            <h2
              id="configurator-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-[clamp(1.85rem,1.25rem+2.1vw,3rem)] leading-[1.06] font-bold tracking-tight text-[#F5F6F8]"
            >
              Configurá tu Toyota{" "}
              <span className="text-[#EB0A1E]">{model.name}</span>
            </h2>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-[#F5F6F8]/60 sm:text-sm">
            Elegí el color exterior, la versión y la vista que preferís. Luego
            enviá tu configuración exacta por WhatsApp a{" "}
            <strong className="font-semibold text-[#F5F6F8]">
              TM S.A. {branch.name}
            </strong>
            .
          </p>
        </div>

        {/* Porsche-style 72% / 28% Split Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,72%)_minmax(0,28%)]">
          {/* LEFT: Main Viewer (~72%) */}
          <div className="flex flex-col gap-3">
            <div className="relative h-[400px] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0B0C0E] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.85)] sm:h-[500px] lg:h-[580px]">
              {isHilux ? (
                <>
                  <ShowroomCanvas
                    paint={selectedPaint}
                    isTailgateOpen={isTailgateOpen}
                    lightingMode={lightingMode}
                    lightsOn={lightsOn}
                    cameraPreset={cameraPreset}
                    cameraTrigger={cameraTrigger}
                  />

                  {/* Hilux Live 3D Floating Controls */}
                  <div
                    role="toolbar"
                    aria-label="Controles 3D de Toyota Hilux"
                    className="absolute top-4 right-4 z-20 flex flex-wrap items-center justify-end gap-1.5"
                  >
                    <button
                      type="button"
                      aria-pressed={isTailgateOpen}
                      onClick={() => setIsTailgateOpen((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold backdrop-blur-xl transition-all ${
                        isTailgateOpen
                          ? "border-[#EB0A1E] bg-[#EB0A1E] text-white"
                          : "border-white/15 bg-[#0B0C0E]/65 text-[#F5F6F8] hover:border-white/35"
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isTailgateOpen ? "Cerrar Portón" : "Abrir Portón"}</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={lightsOn}
                      onClick={() => setLightsOn((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold backdrop-blur-xl transition-all ${
                        lightsOn
                          ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                          : "border-white/15 bg-[#0B0C0E]/65 text-[#F5F6F8] hover:border-white/35"
                      }`}
                    >
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Luces</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={lightingMode === "night"}
                      onClick={toggleDayNight}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0B0C0E]/65 px-3 py-2 text-[11px] font-semibold text-[#F5F6F8] backdrop-blur-xl transition-all hover:border-white/35"
                    >
                      {lightingMode === "day" ? (
                        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      )}
                      <span>{lightingMode === "day" ? "Noche" : "Día"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInterior360Open(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EB0A1E]/55 bg-[#EB0A1E]/20 px-3 py-2 text-[11px] font-semibold text-white backdrop-blur-xl transition-all hover:bg-[#EB0A1E]"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Interior 360°</span>
                    </button>
                  </div>
                </>
              ) : (
                <ConfiguratorImageStage
                  model={model}
                  paint={selectedPaint}
                  angle={activeAngle}
                />
              )}
            </div>

            {/* Bottom Thumbnail Strip (Angles) */}
            <div
              role="toolbar"
              aria-label="Seleccionar ángulo de vista"
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
            >
              {ANGLE_OPTIONS.map((angle) => {
                const isActive = activeAngleId === angle.id;
                return (
                  <button
                    key={angle.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectAngle(angle)}
                    className={`group flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-all ${
                      isActive
                        ? "border-[#EB0A1E] bg-[#EB0A1E]/12 text-white shadow-[0_8px_24px_-12px_rgba(235,10,30,0.75)]"
                        : "border-white/12 bg-white/[0.03] text-[#F5F6F8]/70 hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        isActive
                          ? "border-[#EB0A1E]/60 bg-[#EB0A1E]/25 text-white"
                          : "border-white/12 bg-white/[0.04] text-[#F5F6F8]/60 group-hover:text-white"
                      }`}
                    >
                      {angle.id === "interior" ? (
                        <Compass className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Camera className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">
                        {angle.shortLabel}
                      </span>
                      <span className="block truncate text-[10px] text-[#F5F6F8]/48">
                        {isHilux && angle.id === "interior"
                          ? "Vista 360°"
                          : angle.viewMode === "exterior"
                            ? "Exterior"
                            : "Cabina"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Sticky Configuration Panel (~28%) */}
          <aside
            aria-label="Opciones de configuración"
            className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0C0E]/75 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:sticky lg:top-24"
          >
            <div className="space-y-6 p-5 sm:p-6">
              {/* 1. Color Exterior */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.18em] text-[#F5F6F8]/65 uppercase">
                    Color Exterior
                  </h3>
                  <span className="text-xs font-semibold text-[#F5F6F8]">
                    {selectedPaint.name}
                  </span>
                </div>
                <p className="mt-0.5 text-right text-[11px] text-[#F5F6F8]/48">
                  Acabado {selectedPaint.finish}
                </p>

                <div className="mt-4 space-y-4">
                  {COLOR_FAMILIES.map((family) => {
                    const swatches = family.ids
                      .map((id) => PAINT_OPTIONS.find((p) => p.id === id))
                      .filter((p): p is PaintOption => Boolean(p));

                    return (
                      <div key={family.label}>
                        <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#F5F6F8]/45 uppercase">
                          {family.label}
                        </span>
                        <div className="mt-2 flex flex-wrap gap-2.5">
                          {swatches.map((paint) => {
                            const active = selectedPaint.id === paint.id;
                            const isLight =
                              paint.id === "super-blanco" ||
                              paint.id === "blanco-perlado" ||
                              paint.id === "plata-metalizado";

                            return (
                              <button
                                key={paint.id}
                                type="button"
                                aria-label={`Seleccionar color ${paint.name} (${paint.finish})`}
                                aria-pressed={active}
                                title={`${paint.name} · ${paint.finish}`}
                                onClick={() => setSelectedPaint(paint)}
                                className={`relative flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 ${
                                  active
                                    ? "scale-105 border-white ring-2 ring-[#EB0A1E] ring-offset-2 ring-offset-[#0B0C0E]"
                                    : "border-white/20 hover:scale-105 hover:border-white/55"
                                }`}
                                style={{ backgroundColor: paint.hex }}
                              >
                                {active && (
                                  <Check
                                    className={`h-4 w-4 ${
                                      isLight ? "text-[#0B0C0E]" : "text-white"
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Versión / Estilo */}
              <div className="border-t border-white/10 pt-5">
                <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.18em] text-[#F5F6F8]/65 uppercase">
                  Versión / Estilo
                </h3>
                <div
                  role="group"
                  aria-label="Seleccionar versión de interés"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {versions.map((ver) => {
                    const active = selectedVersion === ver;
                    return (
                      <button
                        key={ver}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedVersion(ver)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? "border-[#EB0A1E] bg-[#EB0A1E]/18 text-white"
                            : "border-white/12 bg-white/[0.03] text-[#F5F6F8]/72 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        {ver}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Interacciones / Accesos Rápidos */}
              <div className="border-t border-white/10 pt-5">
                <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.18em] text-[#F5F6F8]/65 uppercase">
                  Vista e Interacción
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {isHilux ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setInterior360Open(true)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EB0A1E]/50 bg-[#EB0A1E]/15 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#EB0A1E]"
                      >
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Interior 360°</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={isTailgateOpen}
                        onClick={() => setIsTailgateOpen((v) => !v)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          isTailgateOpen
                            ? "border-white/40 bg-white/15 text-white"
                            : "border-white/12 bg-white/[0.04] text-[#F5F6F8]/80 hover:border-white/30"
                        }`}
                      >
                        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isTailgateOpen ? "Cerrar" : "Portón"}</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-pressed={activeAngle.viewMode === "exterior"}
                        onClick={() => setActiveAngleId("front-34")}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          activeAngle.viewMode === "exterior"
                            ? "border-white/40 bg-white/15 text-white"
                            : "border-white/12 bg-white/[0.04] text-[#F5F6F8]/75 hover:border-white/30"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Exterior</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={activeAngle.viewMode === "interior"}
                        onClick={() => setActiveAngleId("interior")}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          activeAngle.viewMode === "interior"
                            ? "border-[#EB0A1E] bg-[#EB0A1E]/20 text-white"
                            : "border-white/12 bg-white/[0.04] text-[#F5F6F8]/75 hover:border-white/30"
                        }`}
                      >
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Interior</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Summary + Primary WhatsApp CTA */}
            <div className="border-t border-white/12 bg-[#0E1015]/95 p-5 sm:p-6">
              <div className="mb-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2 text-[#F5F6F8]/60">
                  <span>Configuración</span>
                  <span className="truncate font-semibold text-[#F5F6F8]">
                    {selectedPaint.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#F5F6F8]/60">
                  <span>Versión</span>
                  <span className="truncate font-medium text-[#F5F6F8]/90">
                    {selectedVersion}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#F5F6F8]/60">
                  <span>Sucursal</span>
                  <span className="font-medium text-[#F5F6F8]/90">
                    TM S.A. {branch.name}
                  </span>
                </div>
              </div>

              <a
                href={whatsappConfigUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-5 py-3 text-xs font-semibold tracking-wide text-white shadow-[0_12px_28px_-10px_rgba(235,10,30,0.9)] transition-colors hover:bg-[#ff1b2f]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Cotizar esta configuración</span>
              </a>
            </div>
          </aside>
        </div>
      </div>

      {/* Fullscreen Interior 360° Viewer for Hilux */}
      {isHilux && (
        <Interior360Viewer
          isOpen={interior360Open}
          onClose={() => {
            setInterior360Open(false);
            setActiveAngleId("front-34");
          }}
          paint={selectedPaint}
          branch={showroomBranch}
        />
      )}
    </section>
  );
}
