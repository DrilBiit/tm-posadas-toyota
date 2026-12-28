"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  ChevronRight,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  buildTmsaWhatsAppUrl,
  ModelChapter,
  NewVehicleModel,
  TMSA_BRANCHES,
  TmsaBranchId,
} from "@/data/tmsa";
import { VehiclePhoto } from "@/components/sections/VehiclePhoto";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { ModelConfigurator } from "@/components/ModelConfigurator";

interface ModelEditorialPageProps {
  model: NewVehicleModel;
  nextModel: NewVehicleModel;
}

interface ChapterBlockProps {
  chapter: ModelChapter;
  index: number;
  model: NewVehicleModel;
  isLast: boolean;
}

function NarrativeChapter({
  chapter,
  index,
  model,
  isLast,
}: ChapterBlockProps) {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [36, -36]
  );

  const imageFirst = index % 2 === 1;

  return (
    <section
      ref={containerRef}
      aria-labelledby={`chapter-${chapter.numero}`}
      className="relative border-t border-white/[0.08] py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16">
        {/* Narrative Text Column */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`flex flex-col lg:col-span-5 ${
            imageFirst ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.26em] text-[#EB0A1E]">
              {chapter.numero}
            </span>
            <span aria-hidden="true" className="h-px w-8 bg-white/20" />
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#F5F6F8]/60 uppercase">
              {chapter.eyebrow}
            </span>
          </div>

          <h2
            id={`chapter-${chapter.numero}`}
            className="mt-5 font-[family-name:var(--font-display)] text-[clamp(1.85rem,1.2rem+2vw,3rem)] leading-[1.08] font-bold tracking-tight text-[#F5F6F8]"
          >
            {chapter.titulo}
          </h2>

          <p className="mt-6 text-[15px] leading-[1.75] text-[#F5F6F8]/70 sm:text-base">
            {chapter.texto}
          </p>

          {isLast && model.highlights.length > 0 && (
            <ul className="mt-8 space-y-3 border-t border-white/10 pt-6">
              {model.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-[#F5F6F8]/82"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#EB0A1E]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        {/* Parallax Visual Frame */}
        <div
          className={`relative lg:col-span-7 ${
            imageFirst ? "lg:order-1" : "lg:order-2"
          }`}
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/12 bg-[radial-gradient(circle_at_50%_38%,#1D222D_0%,#11141B_58%,#0B0C0E_100%)] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.85)]">
            {/* Ambient studio accent */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${
                index === 0
                  ? "bg-[radial-gradient(circle_at_80%_20%,rgba(235,10,30,0.16),transparent_55%)]"
                  : index === 1
                    ? "bg-[radial-gradient(circle_at_20%_80%,rgba(235,10,30,0.14),transparent_55%)]"
                    : "bg-[radial-gradient(circle_at_50%_15%,rgba(255,255,255,0.08),transparent_60%)]"
              }`}
            />

            {/* Subtle chapter watermark */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-5 left-6 z-10 font-[family-name:var(--font-display)] text-[11px] font-bold tracking-[0.26em] text-white/30 uppercase"
            >
              {model.name} · {chapter.numero}
            </span>

            <motion.div
              style={{ y: parallaxY }}
              className="relative h-full w-full scale-[1.06]"
            >
              <VehiclePhoto
                src={`/images/modelos/${model.slug}.webp`}
                alt={`Toyota ${model.name} — ${chapter.eyebrow}`}
                fallbackLabel={`Toyota ${model.name}`}
                fallbackSublabel={`${chapter.numero} · ${chapter.eyebrow}`}
                fit="contain"
                variant="dark"
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="h-full w-full"
                imgClassName="p-8 sm:p-12 drop-shadow-[0_26px_42px_rgba(0,0,0,0.75)]"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ModelEditorialPage({
  model,
  nextModel,
}: ModelEditorialPageProps) {
  const [selectedBranch, setSelectedBranch] = useState<TmsaBranchId>("posadas");
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroImageScale = useTransform(
    heroScroll,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.08]
  );
  const heroImageY = useTransform(
    heroScroll,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 48]
  );

  const branch = TMSA_BRANCHES[selectedBranch];
  const isHilux = model.slug === "hilux";
  const whatsappUrl = buildTmsaWhatsAppUrl(
    `0km Toyota ${model.name} · Sucursal ${branch.name}`
  );
  const warrantyWhatsAppUrl = buildTmsaWhatsAppUrl(
    `Consulta Garantía Toyota 10 y Servicios Oficiales para ${model.name} · Sucursal ${branch.name}`
  );

  return (
    <div className="min-h-[100dvh] w-full bg-[#0B0C0E] text-[#F5F6F8]">
      {/* Discrete Editorial Top Bar */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#0B0C0E]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/#catalogo-0km"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F5F6F8]/80 transition-colors hover:border-white/30 hover:text-white"
              aria-label="Volver al catálogo 0km"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-xs text-[#F5F6F8]/55"
            >
              <Link href="/" className="transition-colors hover:text-white">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" />
              <Link
                href="/#catalogo-0km"
                className="hidden transition-colors hover:text-white sm:inline"
              >
                Modelos 0km
              </Link>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 opacity-50 sm:inline" />
              <span className="truncate font-semibold text-[#F5F6F8]">
                {model.name}
              </span>
            </nav>
          </div>

          {/* Branch Switcher (Posadas / Eldorado) */}
          <div
            role="group"
            aria-label="Seleccionar sucursal TM S.A."
            className="inline-flex shrink-0 items-center rounded-full border border-white/15 bg-white/[0.04] p-1 text-[11px] font-semibold"
          >
            {(["posadas", "eldorado"] as TmsaBranchId[]).map((id) => {
              const active = selectedBranch === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedBranch(id)}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    active
                      ? "bg-[#EB0A1E] text-white"
                      : "text-[#F5F6F8]/65 hover:text-white"
                  }`}
                >
                  {TMSA_BRANCHES[id].name}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main>
        {/* 1. HERO FULL-VIEWPORT (100dvh) */}
        <section
          ref={heroRef}
          aria-labelledby="model-hero-title"
          className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#0B0C0E] pt-24 pb-8"
        >
          {/* Cinematographic Studio Lighting Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_46%,rgba(255,255,255,0.07)_0%,rgba(235,10,30,0.08)_38%,rgba(11,12,14,0)_75%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/85 to-transparent"
          />

          {/* Top Editorial Headline */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 pt-6 text-center sm:px-6 md:pt-10">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-[11px] font-semibold tracking-[0.22em] text-[#F5F6F8]/80 uppercase backdrop-blur-md"
            >
              {model.badgeTone === "hybrid" && (
                <Sparkles
                  className="h-3 w-3 text-[#EB0A1E]"
                  aria-hidden="true"
                />
              )}
              <span>
                Toyota {model.accentLabel} · TM S.A. {branch.name}
              </span>
            </motion.div>

            <motion.h1
              id="model-hero-title"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.75,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 font-[family-name:var(--font-display)] text-[clamp(2.75rem,1.5rem+5.2vw,6.25rem)] leading-[0.98] font-bold tracking-[-0.03em] text-[#F5F6F8]"
            >
              {model.name}
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.75,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#F5F6F8]/70 sm:text-lg"
            >
              {model.tagline}
            </motion.p>
          </div>

          {/* Center Protagonist Vehicle Visual */}
          <div className="relative z-10 mx-auto my-6 flex w-full max-w-[1120px] flex-1 items-center justify-center px-4 sm:px-6">
            <motion.div
              style={{ scale: heroImageScale, y: heroImageY }}
              className="relative h-[34dvh] min-h-[230px] w-full max-h-[470px] sm:h-[42dvh]"
            >
              <VehiclePhoto
                src={`/images/modelos/${model.slug}.webp`}
                alt={`Toyota ${model.name} 0km — Vista principal`}
                fallbackLabel={`Toyota ${model.name}`}
                fallbackSublabel={model.accentLabel}
                fit="contain"
                variant="dark"
                sizes="(max-width: 1200px) 95vw, 1120px"
                className="h-full w-full rounded-3xl"
                imgClassName="p-2 sm:p-4 drop-shadow-[0_36px_55px_rgba(0,0,0,0.85)]"
              />
            </motion.div>
          </div>

          {/* Floating Bottom Glassmorphism Action Bar */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-20 mx-auto w-full max-w-[920px] px-4 sm:px-6"
          >
            <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-white/15 bg-[#0B0C0E]/65 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:flex-row sm:items-center sm:px-5 sm:py-3.5">
              <div className="hidden flex-col sm:flex">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#F5F6F8]/50 uppercase">
                  Concesionario Oficial Toyota
                </span>
                <span className="text-xs font-semibold text-[#F5F6F8]/90">
                  TM S.A. {branch.name} · {model.categories.join(" · ")}
                </span>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_28px_-10px_rgba(235,10,30,0.9)] transition-colors hover:bg-[#ff1b2f]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cotizar por WhatsApp</span>
                </a>

                {isHilux ? (
                  <Link
                    href="/#showroom-hero"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F5F6F8] transition-colors hover:border-white/35 hover:bg-white/[0.12]"
                  >
                    <Box className="h-4 w-4 shrink-0 text-[#EB0A1E]" aria-hidden="true" />
                    <span>Abrir Showroom 3D</span>
                  </Link>
                ) : model.etoyotaUrl ? (
                  <a
                    href={model.etoyotaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F5F6F8] transition-colors hover:border-white/35 hover:bg-white/[0.12]"
                  >
                    <span>Ver en e-Toyota</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        </section>

        {/* 2. FRANJA DE CIFRAS DE IMPACTO (3 COLUMNS) */}
        <section
          aria-label={`Datos destacados de Toyota ${model.name}`}
          className="border-y border-white/10 bg-[#0E1014]"
        >
          <div className="mx-auto grid max-w-[1360px] grid-cols-1 divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
            {model.stats.map((stat, idx) => (
              <motion.div
                key={`${stat.valor}-${stat.label}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col items-center justify-center px-6 py-12 text-center md:py-16"
              >
                <span className="font-[family-name:var(--font-display)] text-[clamp(2rem,1.4rem+2.2vw,3.35rem)] leading-none font-bold tracking-tight text-[#F5F6F8] tabular-nums">
                  {stat.valor}
                </span>
                <span className="mt-3 max-w-[240px] text-xs font-medium tracking-[0.14em] text-[#F5F6F8]/58 uppercase">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 2.5. CONFIGURADOR VISUAL ESTILO PORSCHE */}
        <ModelConfigurator model={model} selectedBranch={selectedBranch} />

        {/* 3. CAPÍTULOS NARRATIVOS (ALTERNATING IMAGE <-> TEXT) */}
        <div>
          {model.capitulos.map((chapter, idx) => (
            <NarrativeChapter
              key={chapter.numero}
              chapter={chapter}
              index={idx}
              model={model}
              isLast={idx === model.capitulos.length - 1}
            />
          ))}
        </div>

        {/* 4. RESPALDO TOYOTA 10 */}
        <section
          aria-labelledby="respaldo-toyota-10-heading"
          className="border-t border-white/10 px-4 py-20 sm:px-6 md:py-28"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-[1360px] overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#14171F] via-[#0E1015] to-[#0B0C0E] p-8 sm:p-12 md:p-16"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-[#EB0A1E]/15 blur-[110px]"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#EB0A1E]/40 bg-[#EB0A1E]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#ff8f99] uppercase">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Garantía Oficial Toyota 10</span>
                </div>
                <h2
                  id="respaldo-toyota-10-heading"
                  className="mt-5 font-[family-name:var(--font-display)] text-[clamp(1.75rem,1.2rem+2vw,2.9rem)] leading-[1.08] font-bold tracking-tight text-[#F5F6F8]"
                >
                  Respaldo de{" "}
                  <span className="text-[#EB0A1E]">
                    hasta 10 años o 200.000 km
                  </span>
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F5F6F8]/70 sm:text-base">
                  Realizando los servicios oficiales de mantenimiento programado
                  en los talleres certificados ISO 9001 e ISO 14001 de{" "}
                  <strong className="font-semibold text-[#F5F6F8]">
                    TM S.A.
                  </strong>{" "}
                  en Posadas y Eldorado, extendés la tranquilidad de tu{" "}
                  {model.name} año tras año.
                </p>

                <div className="mt-6 flex flex-wrap gap-4 text-xs text-[#F5F6F8]/65">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#EB0A1E]"
                      aria-hidden="true"
                    />
                    Posadas: {TMSA_BRANCHES.posadas.address}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#EB0A1E]"
                      aria-hidden="true"
                    />
                    Eldorado: {TMSA_BRANCHES.eldorado.address}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                <a
                  href={warrantyWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3 text-xs font-semibold tracking-wide text-[#F5F6F8] transition-all hover:border-[#EB0A1E] hover:bg-[#EB0A1E] hover:text-white lg:w-auto"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Consultar Garantía y Servicios</span>
                </a>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 5. CTA FINAL + SIGUIENTE MODELO */}
        <section
          aria-labelledby="cta-final-heading"
          className="border-t border-white/10 bg-[#090A0C] px-4 py-20 sm:px-6 md:py-28"
        >
          <div className="mx-auto max-w-[1360px]">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#EB0A1E] uppercase">
                  Asesoramiento Oficial · {branch.name}
                </p>
                <h2
                  id="cta-final-heading"
                  className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2rem,1.4rem+2.4vw,3.5rem)] leading-[1.04] font-bold tracking-tight text-[#F5F6F8]"
                >
                  Dá el próximo paso hacia tu Toyota {model.name}.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#F5F6F8]/65 sm:text-base">
                  Consultá disponibilidad, versiones, colores y opciones de
                  financiación directamente con un asesor oficial de TM S.A.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-7 py-3 text-sm font-semibold tracking-wide text-white shadow-[0_12px_30px_-10px_rgba(235,10,30,0.85)] transition-colors hover:bg-[#ff1b2f]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cotizar {model.name} por WhatsApp</span>
                </a>

                {model.etoyotaUrl && (
                  <a
                    href={model.etoyotaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-[#F5F6F8] transition-colors hover:border-white/35 hover:bg-white/[0.1]"
                  >
                    <span>Ver en e-Toyota</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {/* Next Model Luxury Navigation Card */}
            <Link
              href={`/modelos/${nextModel.slug}`}
              className="group mt-14 flex flex-col items-stretch justify-between gap-6 overflow-hidden rounded-3xl border border-white/12 bg-white/[0.02] p-6 backdrop-blur-xl transition-all duration-300 hover:border-white/30 hover:bg-white/[0.04] sm:flex-row sm:items-center sm:p-8"
            >
              <div className="flex flex-col">
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#F5F6F8]/48 uppercase">
                  Siguiente Modelo en el Catálogo
                </span>
                <div className="mt-2 flex items-center gap-3">
                  <span className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#F5F6F8] transition-colors group-hover:text-white sm:text-4xl">
                    Toyota {nextModel.name}
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#F5F6F8] transition-all group-hover:translate-x-1 group-hover:border-[#EB0A1E] group-hover:bg-[#EB0A1E]">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 max-w-xl text-sm text-[#F5F6F8]/62">
                  {nextModel.tagline}
                </p>
              </div>

              <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#14171F] sm:h-32 sm:w-56">
                <VehiclePhoto
                  src={`/images/modelos/${nextModel.slug}.webp`}
                  alt={`Siguiente modelo: Toyota ${nextModel.name}`}
                  fallbackLabel={nextModel.name}
                  fallbackSublabel={nextModel.accentLabel}
                  fit="contain"
                  variant="dark"
                  sizes="224px"
                  className="h-full w-full"
                  imgClassName="p-3 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter selectedBranch={selectedBranch} />
    </div>
  );
}
