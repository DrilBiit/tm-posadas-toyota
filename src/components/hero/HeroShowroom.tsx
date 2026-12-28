"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Camera,
  ChevronDown,
  Clock,
  Lightbulb,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Phone,
  Plus,
  Rotate3d,
  Sun,
  X,
} from "lucide-react";
import {
  BRANCH_OPTIONS,
  BranchId,
  buildWhatsAppContactUrl,
  buildWhatsAppQuoteUrl,
  CameraPresetId,
  HEADER_LINKS,
  LightingMode,
  PAINT_OPTIONS,
  PaintOption,
  SERVICE_CARDS,
  VEHICLE_MODEL_NAME,
} from "@/data/showroom";

const ShowroomCanvas = dynamic(
  () =>
    import("@/components/showroom/ShowroomCanvas").then(
      (mod) => mod.ShowroomCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0B0C0E]">
        <span className="text-xs tracking-[0.22em] text-[#F5F6F8]/60 uppercase">
          Iniciando showroom 3D...
        </span>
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

const DEEP_GLASS =
  "bg-[#0B0C0E]/70 backdrop-blur-xl border border-white/10 shadow-2xl";

interface HeroShowroomProps {
  selectedBranch: BranchId;
  onSelectBranch: (id: BranchId) => void;
}

export function HeroShowroom({
  selectedBranch,
  onSelectBranch,
}: HeroShowroomProps) {
  const [selectedPaint, setSelectedPaint] = useState<PaintOption>(
    PAINT_OPTIONS[0]
  );
  const [isTailgateOpen, setIsTailgateOpen] = useState(false);
  const [lightingMode, setLightingMode] = useState<LightingMode>("day");
  const [lightsOn, setLightsOn] = useState(false);
  const [activeCardId, setActiveCardId] = useState<string>(SERVICE_CARDS[0].id);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("hero");
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [zoomSignal, setZoomSignal] = useState<{
    direction: "in" | "out";
    seq: number;
  } | null>(null);
  const [hasInteracted3D, setHasInteracted3D] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [interiorOpen, setInteriorOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const toolbarRef = useRef<HTMLDivElement>(null);
  const contactDialogRef = useRef<HTMLDialogElement>(null);

  const branch = BRANCH_OPTIONS[selectedBranch];
  const whatsappQuoteUrl = useMemo(
    () => buildWhatsAppQuoteUrl(selectedPaint, branch),
    [selectedPaint, branch]
  );
  const whatsappContactUrl = useMemo(
    () => buildWhatsAppContactUrl(branch),
    [branch]
  );

  // Sync native <dialog> modal for Contactar (includes dealership hours & both branches)
  useEffect(() => {
    const dialog = contactDialogRef.current;
    if (!dialog) return;
    if (contactOpen && !dialog.open) {
      dialog.showModal();
    } else if (!contactOpen && dialog.open) {
      dialog.close();
    }
  }, [contactOpen]);

  // Roving tabindex fallback for role="toolbar" when native focusgroup is unsupported
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || typeof HTMLElement === "undefined") return;
    if ("focusGroup" in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(
        bar.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")
      );

    const items = getItems();
    items.forEach((el, idx) => {
      el.tabIndex = idx === 0 ? 0 : -1;
    });

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      const list = getItems();
      if (target && list.includes(target)) {
        list.forEach((el) => {
          el.tabIndex = el === target ? 0 : -1;
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const list = getItems();
      const current = list.indexOf(document.activeElement as HTMLElement);
      if (current === -1) return;

      let next = -1;
      if (e.key === "ArrowRight") next = (current + 1) % list.length;
      else if (e.key === "ArrowLeft")
        next = (current - 1 + list.length) % list.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = list.length - 1;

      if (next !== -1) {
        e.preventDefault();
        list[next].focus();
      }
    };

    bar.addEventListener("focusin", handleFocusIn);
    bar.addEventListener("keydown", handleKeyDown);
    return () => {
      bar.removeEventListener("focusin", handleFocusIn);
      bar.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelectCard = useCallback((cardId: string) => {
    const card = SERVICE_CARDS.find((c) => c.id === cardId);
    if (!card) return;
    setActiveCardId(card.id);
    setCameraPreset(card.cameraPreset);
    setCameraTrigger((n) => n + 1);
    setMobileMenuOpen(false);
    setStatusMessage(`Vista activa: ${card.title}`);
  }, []);

  const handleSelectPaint = useCallback((paint: PaintOption) => {
    setSelectedPaint(paint);
    setStatusMessage(`Pintura seleccionada: ${paint.name}`);
  }, []);

  const handleToggleTailgate = useCallback(() => {
    setIsTailgateOpen((prev) => {
      const next = !prev;
      if (next) {
        setCameraPreset("rear");
        setCameraTrigger((n) => n + 1);
      }
      setStatusMessage(
        next ? "Portón trasero abierto" : "Portón trasero cerrado"
      );
      return next;
    });
  }, []);

  const handleToggleLighting = useCallback((mode: LightingMode) => {
    setLightingMode(mode);
    if (mode === "night") {
      setLightsOn(true);
      setStatusMessage("Modo noche activado con luces sugeridas encendidas");
    } else {
      setStatusMessage("Modo día activado con reflejos de sala de entrega");
    }
  }, []);

  const handleToggleLights = useCallback(() => {
    setLightsOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next ? "Luces del vehículo encendidas" : "Luces del vehículo apagadas"
      );
      return next;
    });
  }, []);

  const handleZoom = useCallback((direction: "in" | "out") => {
    setZoomSignal((prev) => ({
      direction,
      seq: (prev?.seq ?? 0) + 1,
    }));
    setStatusMessage(
      direction === "in" ? "Acercando cámara 3D" : "Alejando cámara 3D"
    );
  }, []);

  const handleSelectBranch = useCallback(
    (id: BranchId) => {
      onSelectBranch(id);
      setStatusMessage(`Sucursal seleccionada: ${BRANCH_OPTIONS[id].name}`);
    },
    [onSelectBranch]
  );

  const handleNavJump = useCallback((href: string, id: string) => {
    setMobileMenuOpen(false);
    setActiveCardId(id);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <section
      id="showroom-hero"
      aria-label="Showroom 3D Interactivo Toyota Hilux 2027"
      className="relative h-[100dvh] min-h-[620px] w-full overflow-hidden bg-[#0B0C0E] text-[#F5F6F8] select-none"
    >
      {/* Live region for screen reader announcements */}
      <p role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      {/* Full-bleed 3D Showroom Canvas */}
      <div id="showroom-main" className="absolute inset-0 z-0">
        <ShowroomCanvas
          paint={selectedPaint}
          isTailgateOpen={isTailgateOpen}
          lightingMode={lightingMode}
          lightsOn={lightsOn}
          cameraPreset={cameraPreset}
          cameraTrigger={cameraTrigger}
          zoomSignal={zoomSignal}
          onUserInteract={() => setHasInteracted3D(true)}
        />
      </div>

      {/* Soft dark left-side gradient scrim for 100% editorial contrast behind title & 01-04 rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[72%] bg-gradient-to-r from-[#0B0C0E]/75 via-[#0B0C0E]/20 to-transparent md:w-[46%] lg:w-[38%]"
      />

      {/* FLOATING HEADER */}
      <header className="pointer-events-none fixed inset-x-3 top-3 z-40 md:inset-x-6 md:top-5">
        <div
          className={`${DEEP_GLASS} pointer-events-auto mx-auto flex max-w-[1480px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 md:px-5 md:py-3`}
        >
          {/* Brand Lockup: TM S.A. | TOYOTA */}
          <a
            href="#showroom-hero"
            onClick={(e) => {
              e.preventDefault();
              handleSelectCard("modelos-0km");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="group flex shrink-0 items-center gap-2.5 rounded-lg py-0.5"
            aria-label="TM S.A. Toyota Misiones - Inicio"
          >
            <span
              aria-hidden="true"
              className="h-5 w-1 rounded-full bg-[#EB0A1E] transition-transform duration-300 group-hover:scale-y-110"
            />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.12em] text-[#F5F6F8] md:text-[15px]">
              TM S.A.
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-white/20" />
            <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-[0.18em] text-[#F5F6F8]/90 md:text-[15px]">
              TOYOTA
            </span>
          </a>

          {/* Primary Desktop Navigation */}
          <nav
            aria-label="Principal"
            className="hidden items-center gap-1 lg:flex"
          >
            <ul className="flex items-center gap-1">
              {HEADER_LINKS.map((link) => {
                const isActive = activeCardId === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavJump(link.href, link.id);
                      }}
                      className={`inline-flex rounded-xl px-3.5 py-2 text-xs font-medium tracking-wide transition-colors ${
                        isActive
                          ? "bg-white/12 text-[#F5F6F8]"
                          : "text-[#F5F6F8]/72 hover:bg-white/[0.08] hover:text-[#F5F6F8]"
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Branch Selector (Posadas · Eldorado) + Contactar CTA + Mobile Menu */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Branch Segmented Switch */}
            <div
              role="group"
              aria-label="Selector de sucursal"
              className="hidden items-center rounded-xl border border-white/10 bg-black/45 p-0.5 sm:flex"
            >
              {(["posadas", "eldorado"] as BranchId[]).map((id) => {
                const active = selectedBranch === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectBranch(id)}
                    className={`flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[11px] font-medium tracking-wide transition-all ${
                      active
                        ? "bg-white/14 text-[#F5F6F8] shadow-sm"
                        : "text-[#F5F6F8]/60 hover:text-[#F5F6F8]"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#EB0A1E]"
                      />
                    )}
                    {BRANCH_OPTIONS[id].name}
                  </button>
                );
              })}
            </div>

            {/* Red CTA: Contactar (opens clean contact & dealership hours modal) */}
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#EB0A1E] px-3.5 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_6px_24px_-6px_rgba(235,10,30,0.8)] transition-all hover:bg-[#ff1b2f] active:scale-[0.98] md:px-4"
            >
              <span>Contactar</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="tm-touch-target inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#F5F6F8] transition-colors hover:bg-white/12 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Collapsible Navigation + Branch Selector */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-panel"
            className={`${DEEP_GLASS} pointer-events-auto mt-2 rounded-2xl p-3.5 lg:hidden`}
          >
            <nav aria-label="Navegación móvil">
              <ul className="grid grid-cols-2 gap-1.5">
                {HEADER_LINKS.map((link) => {
                  const isActive = activeCardId === link.id;
                  return (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavJump(link.href, link.id);
                        }}
                        className={`block w-full rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                          isActive
                            ? "border border-[#EB0A1E]/55 bg-[#EB0A1E]/18 text-[#F5F6F8]"
                            : "border border-white/10 bg-white/[0.04] text-[#F5F6F8]/80"
                        }`}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-3 border-t border-white/10 pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#F5F6F8]/60 uppercase">
                <MapPin className="h-3 w-3 text-[#EB0A1E]" aria-hidden="true" />
                Sucursal TM S.A.
              </p>
              <div
                role="group"
                aria-label="Selector de sucursal móvil"
                className="grid grid-cols-2 gap-1.5"
              >
                {(["posadas", "eldorado"] as BranchId[]).map((id) => {
                  const opt = BRANCH_OPTIONS[id];
                  const active = selectedBranch === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectBranch(id)}
                      className={`rounded-xl border px-3 py-2 text-left transition-all ${
                        active
                          ? "border-[#EB0A1E]/60 bg-[#EB0A1E]/18 text-[#F5F6F8]"
                          : "border-white/10 bg-white/[0.04] text-[#F5F6F8]/70"
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {opt.name}
                      </span>
                      <span className="block truncate text-[10px] text-[#F5F6F8]/55">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* HERO MODEL TITLE OVERLAY */}
      <div className="pointer-events-none absolute inset-x-3 top-[70px] z-20 md:inset-x-6 md:top-[88px]">
        <div className="mx-auto flex max-w-[1480px] items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0C0E]/75 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.18em] text-[#F5F6F8]/90 uppercase backdrop-blur-xl">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#EB0A1E]"
                />
                Showroom Oficial · {branch.name}
              </span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1.1rem+1.85vw,2.85rem)] leading-[1.02] font-bold tracking-tight text-[#F5F6F8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              TOYOTA HILUX <span className="text-[#EB0A1E]">2027</span>
            </h1>
            <p className="hidden text-xs font-medium tracking-wide text-[#F5F6F8]/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:block">
              {branch.address} · {selectedPaint.name}
            </p>
          </div>

          {/* 360° Interaction Hint Pill (Desktop) */}
          <div
            className={`${DEEP_GLASS} hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] text-[#F5F6F8]/80 transition-opacity duration-500 md:inline-flex ${
              hasInteracted3D ? "opacity-55" : "opacity-100"
            }`}
          >
            <Rotate3d className="h-3.5 w-3.5 text-[#EB0A1E]" aria-hidden="true" />
            <span>Arrastrá para rotar 360°</span>
          </div>
        </div>
      </div>

      {/* LEFT PANEL: 4 DEEP GLASSMORPHISM CARDS (Desktop vertical rail) */}
      <aside
        aria-label="Accesos principales de TM S.A."
        className="pointer-events-none absolute left-6 top-1/2 z-20 hidden w-[264px] -translate-y-1/2 pt-10 lg:block xl:w-[280px]"
      >
        <ul className="pointer-events-auto flex flex-col gap-2.5">
          {SERVICE_CARDS.map((card) => {
            const isActive = activeCardId === card.id;
            return (
              <li key={card.id}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectCard(card.id)}
                  className={`${DEEP_GLASS} group relative flex w-full flex-col gap-1 overflow-hidden rounded-2xl px-4 py-3.5 text-left transition-all duration-300 hover:border-white/25 hover:bg-[#0B0C0E]/82 ${
                    isActive
                      ? "!border-white/25 !bg-[#0B0C0E]/82 ring-1 ring-[#EB0A1E]/45"
                      : ""
                  }`}
                >
                  {/* Active Toyota Red side accent */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-3 left-0 w-[3px] rounded-r-full transition-all duration-300 ${
                      isActive
                        ? "bg-[#EB0A1E] opacity-100"
                        : "bg-white/25 opacity-0 group-hover:opacity-60"
                    }`}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.14em] ${
                          isActive ? "text-[#EB0A1E]" : "text-[#F5F6F8]/55"
                        }`}
                      >
                        {card.number}
                      </span>
                      <span aria-hidden="true" className="text-[#F5F6F8]/35">
                        ·
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-[0.08em] text-[#F5F6F8]">
                        {card.title}
                      </span>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${
                        isActive
                          ? "translate-x-0.5 -translate-y-0.5 text-[#EB0A1E]"
                          : "text-[#F5F6F8]/45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5F6F8]"
                      }`}
                    />
                  </div>

                  <p className="text-[11px] leading-snug text-[#F5F6F8]/68">
                    {card.subtitle}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* BOTTOM INTERACTIVE CONTROLS (clean corners, scroll cue on desktop left) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 md:inset-x-6 md:bottom-5">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-2">
          {/* Mobile & Tablet 2x2 Compact 4-Card Glass Grid */}
          <aside
            aria-label="Accesos principales de TM S.A."
            className="pointer-events-auto lg:hidden"
          >
            <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {SERVICE_CARDS.map((card) => {
                const isActive = activeCardId === card.id;
                return (
                  <li key={card.id} className="min-w-0">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectCard(card.id)}
                      className={`${DEEP_GLASS} flex w-full items-center gap-1.5 rounded-xl px-2.5 py-2 text-left transition-all ${
                        isActive
                          ? "!border-[#EB0A1E]/70 !bg-[#0B0C0E]/85 ring-1 ring-[#EB0A1E]/30"
                          : ""
                      }`}
                    >
                      <span
                        className={`shrink-0 font-[family-name:var(--font-display)] text-[10px] font-bold ${
                          isActive ? "text-[#EB0A1E]" : "text-[#F5F6F8]/55"
                        }`}
                      >
                        {card.number}
                      </span>
                      <span className="truncate font-[family-name:var(--font-display)] text-[10px] font-semibold tracking-[0.04em] text-[#F5F6F8]">
                        {card.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Main Deep Glassmorphism Control Dock */}
          <div className="flex items-end justify-center lg:justify-between lg:gap-4">
            <a
              href="#catalogo-0km"
              onClick={(e) => {
                e.preventDefault();
                handleNavJump("#catalogo-0km", "modelos-0km");
              }}
              className={`${DEEP_GLASS} pointer-events-auto hidden items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium tracking-wide text-[#F5F6F8]/85 transition-colors hover:border-white/25 hover:text-white lg:inline-flex`}
            >
              <span>Explorar catálogo</span>
              <ChevronDown
                className="h-3.5 w-3.5 animate-bounce text-[#EB0A1E]"
                aria-hidden="true"
              />
            </a>
            <div
              ref={toolbarRef}
              role="toolbar"
              aria-label="Controles del showroom 3D Hilux 2027"
              {...({ focusgroup: "toolbar wrap" } as Record<string, string>)}
              className={`${DEEP_GLASS} pointer-events-auto flex w-full flex-col gap-3 rounded-2xl p-3 sm:p-3.5 lg:w-auto lg:flex-row lg:items-center lg:gap-4 lg:px-4 lg:py-3`}
            >
              {/* Official Paint Selector (modifies body_paint ONLY) */}
              <div
                role="group"
                aria-label="Pintura oficial Toyota Hilux"
                className="flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-semibold tracking-[0.16em] text-[#F5F6F8]/55 uppercase">
                    Pintura Oficial
                  </span>
                  <span className="text-[11px] font-medium text-[#F5F6F8]">
                    {selectedPaint.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {PAINT_OPTIONS.map((option) => {
                    const isSelected = selectedPaint.id === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-label={`Color ${option.name}`}
                        aria-pressed={isSelected}
                        title={option.name}
                        onClick={() => handleSelectPaint(option)}
                        className={`tm-touch-target relative flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-200 hover:scale-110 ${
                          isSelected
                            ? "scale-110 border-white ring-2 ring-[#EB0A1E] ring-offset-2 ring-offset-[#0B0C0E]"
                            : "border-white/20 hover:border-white/55"
                        }`}
                        style={{
                          background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45) 0%, ${option.hex} 46%, rgba(0,0,0,0.4) 100%)`,
                          backgroundColor: option.hex,
                        }}
                      >
                        <span className="sr-only">{option.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <span
                role="separator"
                aria-orientation="vertical"
                className="hidden h-10 w-px bg-white/10 lg:block"
              />

              {/* Action Controls: Tailgate + Interior 360° + Lights + Unified Dark Day/Night Pill */}
              <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center sm:gap-2">
                {/* Tailgate GSAP Toggle */}
                <button
                  type="button"
                  aria-pressed={isTailgateOpen}
                  onClick={handleToggleTailgate}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition-all sm:min-h-[42px] sm:px-3 sm:text-xs ${
                    isTailgateOpen
                      ? "border-[#EB0A1E]/65 bg-[#EB0A1E]/20 text-[#F5F6F8]"
                      : "border-white/10 bg-white/[0.05] text-[#F5F6F8]/85 hover:border-white/25 hover:bg-white/10"
                  }`}
                >
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 text-[#EB0A1E] transition-transform duration-300 sm:h-4 sm:w-4 ${
                      isTailgateOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                  <span className="whitespace-nowrap">
                    {isTailgateOpen ? "Cerrar Portón" : "Abrir Portón"}
                  </span>
                </button>

                {/* Highlighted Interior 360° Viewer Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setInteriorOpen(true);
                    setStatusMessage("Abriendo vista Interior 360° Hilux 2027");
                  }}
                  aria-haspopup="dialog"
                  className="group flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#EB0A1E]/45 bg-gradient-to-b from-white/[0.11] to-white/[0.04] px-2.5 py-2 text-[11px] font-semibold tracking-wide text-[#F5F6F8] shadow-[0_0_20px_-8px_rgba(235,10,30,0.75)] transition-all hover:border-[#EB0A1E]/80 hover:bg-[#EB0A1E]/18 active:scale-[0.98] sm:min-h-[42px] sm:px-3.5 sm:text-xs"
                >
                  <Camera
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[#EB0A1E] transition-transform duration-200 group-hover:scale-110 sm:h-4 sm:w-4"
                  />
                  <span className="whitespace-nowrap">Interior 360°</span>
                </button>

                {/* Independent Vehicle Lights Toggle */}
                <button
                  type="button"
                  aria-pressed={lightsOn}
                  aria-label={
                    lightsOn
                      ? "Luces encendidas, presionar para apagar"
                      : "Luces apagadas, presionar para encender"
                  }
                  onClick={handleToggleLights}
                  className={`flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition-all sm:min-h-[42px] sm:px-3 sm:text-xs ${
                    lightsOn
                      ? "border-amber-300/55 bg-amber-400/15 text-[#F5F6F8] shadow-[0_0_18px_-6px_rgba(251,191,36,0.6)]"
                      : "border-white/10 bg-white/[0.05] text-[#F5F6F8]/80 hover:border-white/25 hover:bg-white/10"
                  }`}
                >
                  <Lightbulb
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 transition-colors sm:h-4 sm:w-4 ${
                      lightsOn
                        ? "fill-amber-300 text-amber-300"
                        : "text-[#F5F6F8]/60"
                    }`}
                  />
                  <span className="whitespace-nowrap">Luces</span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      lightsOn ? "bg-amber-300" : "bg-white/25"
                    }`}
                  />
                </button>

                {/* Unified Dark Day / Night Segmented Pill (active icon in Toyota Red #EB0A1E) */}
                <div
                  role="group"
                  aria-label="Iluminación Día y Noche"
                  className="flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/55 p-0.5 sm:min-h-[42px] sm:p-1"
                >
                  <button
                    type="button"
                    aria-pressed={lightingMode === "day"}
                    onClick={() => handleToggleLighting("day")}
                    className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-all sm:flex-none sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                      lightingMode === "day"
                        ? "border-white/15 bg-white/12 text-[#F5F6F8] shadow-inner"
                        : "border-transparent text-[#F5F6F8]/55 hover:text-[#F5F6F8]/90"
                    }`}
                  >
                    <Sun
                      className={`h-3.5 w-3.5 transition-colors ${
                        lightingMode === "day"
                          ? "text-[#EB0A1E]"
                          : "text-current"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Día</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={lightingMode === "night"}
                    onClick={() => handleToggleLighting("night")}
                    className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-all sm:flex-none sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                      lightingMode === "night"
                        ? "border-white/15 bg-white/12 text-[#F5F6F8] shadow-inner"
                        : "border-transparent text-[#F5F6F8]/55 hover:text-[#F5F6F8]/90"
                    }`}
                  >
                    <Moon
                      className={`h-3.5 w-3.5 transition-colors ${
                        lightingMode === "night"
                          ? "text-[#EB0A1E]"
                          : "text-current"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Noche</span>
                  </button>
                </div>

                {/* Discreet Manual Camera Zoom (+ / -) so mouse wheel stays free for page scroll */}
                <div
                  role="group"
                  aria-label="Zoom cámara 3D (o Ctrl + rueda)"
                  title="Zoom 3D (también con Ctrl + rueda)"
                  className="col-span-2 flex min-h-[40px] shrink-0 items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-black/55 p-0.5 sm:col-span-1 sm:min-h-[42px] sm:p-1"
                >
                  <button
                    type="button"
                    onClick={() => handleZoom("out")}
                    aria-label="Alejar cámara 3D"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#F5F6F8]/75 transition-colors hover:bg-white/12 hover:text-white active:scale-95"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span
                    aria-hidden="true"
                    className="h-4 w-px bg-white/10"
                  />
                  <button
                    type="button"
                    onClick={() => handleZoom("in")}
                    aria-label="Acercar cámara 3D"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#F5F6F8]/75 transition-colors hover:bg-white/12 hover:text-white active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <span
                role="separator"
                aria-orientation="vertical"
                className="hidden h-10 w-px bg-white/10 lg:block"
              />

              {/* WhatsApp Quote CTA with Model + Color + Branch */}
              <a
                href={whatsappQuoteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[44px] items-center justify-center gap-2.5 rounded-xl bg-[#EB0A1E] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_8px_28px_-8px_rgba(235,10,30,0.85)] transition-all hover:bg-[#ff1c31] active:scale-[0.98]"
              >
                <MessageCircle
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="flex flex-col text-left leading-tight">
                  <span>Cotizar por WhatsApp</span>
                  <span className="text-[10px] font-normal text-white/85">
                    {VEHICLE_MODEL_NAME.replace("Toyota ", "")} ·{" "}
                    {selectedPaint.name} · {branch.name}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN INTERACTIVE INTERIOR 360° VIEWER */}
      <Interior360Viewer
        isOpen={interiorOpen}
        onClose={() => {
          setInteriorOpen(false);
          setStatusMessage("Regresando al showroom exterior 3D");
        }}
        paint={selectedPaint}
        branch={branch}
      />

      {/* CONTACT & DEALERSHIP HOURS MODAL (integrated cleanly via native <dialog>) */}
      <dialog
        ref={contactDialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        onClose={() => setContactOpen(false)}
        onClick={(e) => {
          const dialog = contactDialogRef.current;
          if (!dialog || e.target !== dialog) return;
          const r = dialog.getBoundingClientRect();
          const inside =
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top &&
            e.clientY <= r.bottom;
          if (!inside) setContactOpen(false);
        }}
        aria-labelledby="contact-modal-title"
        className="m-auto w-[min(92dvw,28rem)] rounded-2xl border border-white/15 bg-[#0B0C0E]/95 p-0 text-[#F5F6F8] shadow-2xl backdrop-blur-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#EB0A1E] uppercase">
                Concesionario Oficial Toyota
              </p>
              <h2
                id="contact-modal-title"
                className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#F5F6F8]"
              >
                TM S.A. · Sucursales y Horarios
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              aria-label="Cerrar ventana de contacto"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#F5F6F8]/80 transition-colors hover:bg-white/12 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-2.5">
            {(["posadas", "eldorado"] as BranchId[]).map((id) => {
              const item = BRANCH_OPTIONS[id];
              const isSelected = selectedBranch === id;
              return (
                <div
                  key={id}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    isSelected
                      ? "border-[#EB0A1E]/55 bg-[#EB0A1E]/10"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#F5F6F8]">
                      {item.name} ·{" "}
                      <span className="font-normal text-[#F5F6F8]/65">
                        {item.label}
                      </span>
                    </p>
                    {!isSelected && (
                      <button
                        type="button"
                        onClick={() => handleSelectBranch(id)}
                        className="rounded-lg border border-white/15 px-2 py-0.5 text-[10px] font-medium text-[#F5F6F8]/80 hover:bg-white/10"
                      >
                        Elegir
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#F5F6F8]/75">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-[#EB0A1E]"
                      aria-hidden="true"
                    />
                    <span>{item.address}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#F5F6F8]/60">
                    <Clock
                      className="h-3.5 w-3.5 shrink-0 text-[#F5F6F8]/50"
                      aria-hidden="true"
                    />
                    <span>{item.hours}</span>
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row">
            <a
              href="tel:08105558672"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-[#F5F6F8] transition-colors hover:bg-white/10"
            >
              <Phone className="h-3.5 w-3.5 text-[#EB0A1E]" aria-hidden="true" />
              <span>0810-555-8672</span>
            </a>
            <a
              href={whatsappContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#ff1b2f]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp {branch.name}</span>
            </a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
