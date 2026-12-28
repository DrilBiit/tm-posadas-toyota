"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Sparkles } from "lucide-react";
import {
  buildTmsaWhatsAppUrl,
  CATALOG_CATEGORIES,
  CatalogCategory,
  NEW_MODELS,
  NewVehicleModel,
  TMSA_BRANCHES,
  TmsaBranchId,
} from "@/data/tmsa";
import { VehiclePhoto } from "./VehiclePhoto";

interface CatalogSectionProps {
  selectedBranch: TmsaBranchId;
}

function badgeClasses(tone: NewVehicleModel["badgeTone"]) {
  switch (tone) {
    case "hybrid":
      return "border-emerald-600/20 bg-emerald-50 text-emerald-800";
    case "gr":
      return "border-[#EB0A1E]/25 bg-[#EB0A1E] text-white";
    case "utility":
      return "border-slate-900/15 bg-slate-900 text-white";
    default:
      return "border-black/10 bg-white/90 text-[#0B0C0E]";
  }
}

export function CatalogSection({ selectedBranch }: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<CatalogCategory>("Todos");

  const branch = TMSA_BRANCHES[selectedBranch];

  const filteredModels = useMemo(() => {
    if (activeCategory === "Todos") return NEW_MODELS;
    return NEW_MODELS.filter((m) => m.categories.includes(activeCategory));
  }, [activeCategory]);

  return (
    <section
      id="catalogo-0km"
      aria-labelledby="catalogo-0km-heading"
      className="relative bg-[#F5F6F8] px-4 py-20 text-[#0B0C0E] sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#0B0C0E]/70 uppercase shadow-xs">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#EB0A1E]"
              />
              Gama Oficial Toyota · {branch.name}
            </div>
            <h2
              id="catalogo-0km-heading"
              className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] leading-[1.06] font-bold tracking-tight text-[#0B0C0E]"
            >
              Catálogo <span className="text-[#EB0A1E]">0km</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#0B0C0E]/68 sm:text-[15px]">
              Los 12 modelos Toyota activos en TM S.A. con asesoramiento oficial
              en Posadas y Eldorado. Elegí tu categoría, explorá cada ficha
              editorial o cotizá al instante por WhatsApp.
            </p>
          </div>

          <p className="text-xs font-medium tracking-wide text-[#0B0C0E]/55">
            Mostrando{" "}
            <strong className="font-semibold tabular-nums text-[#0B0C0E]">
              {filteredModels.length}
            </strong>{" "}
            de {NEW_MODELS.length} modelos
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label="Filtrar catálogo 0km por categoría"
          className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {CATALOG_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            const count =
              category === "Todos"
                ? NEW_MODELS.length
                : NEW_MODELS.filter((m) => m.categories.includes(category))
                    .length;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 ${
                  active
                    ? "border-[#0B0C0E] bg-[#0B0C0E] text-white shadow-md"
                    : "border-black/10 bg-white text-[#0B0C0E]/72 hover:border-black/25 hover:text-[#0B0C0E]"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-black/[0.05] text-[#0B0C0E]/55"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Vehicle Grid: 3 cols desktop, 2 cols tablet, 1 col mobile */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredModels.map((model) => {
            const modelHref = `/modelos/${model.slug}`;
            const whatsappUrl = buildTmsaWhatsAppUrl(
              `0km Toyota ${model.name} · Sucursal ${branch.name}`
            );

            return (
              <article
                key={model.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-black/[0.07] bg-white shadow-[0_10px_30px_-18px_rgba(11,12,14,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-black/15 hover:shadow-[0_24px_50px_-20px_rgba(11,12,14,0.22)]"
              >
                {/* Official 0km Photo Container -> Link to Editorial Model Page */}
                <Link
                  href={modelHref}
                  aria-label={`Ver detalles de Toyota ${model.name}`}
                  className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4F5F7] via-[#EAECEF] to-[#E2E6EC]"
                >
                  <VehiclePhoto
                    src={`/images/modelos/${model.slug}.webp`}
                    alt={`Toyota ${model.name} 0km`}
                    fallbackLabel={model.name}
                    fallbackSublabel={model.accentLabel}
                    fit="contain"
                    variant="light"
                    className="h-full w-full"
                    imgClassName="p-5 transition-transform duration-500 group-hover:scale-[1.04]"
                  />

                  {/* Category / Hybrid / GR Badge */}
                  <div className="pointer-events-none absolute top-3.5 right-4 z-10 flex items-center gap-1.5">
                    {model.badge ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-xs ${badgeClasses(model.badgeTone)}`}
                      >
                        {model.badgeTone === "hybrid" && (
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        {model.badge}
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#0B0C0E]/75 uppercase backdrop-blur-xs">
                        {model.categories[0]}
                      </span>
                    )}
                  </div>
                </Link>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-[#0B0C0E]/50">
                    <span>{model.categories.join(" · ")}</span>
                  </div>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[#0B0C0E]">
                    <Link
                      href={modelHref}
                      className="transition-colors hover:text-[#EB0A1E]"
                    >
                      {model.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#0B0C0E]/68">
                    {model.tagline}
                  </p>

                  {/* Actions */}
                  <div className="mt-auto flex items-center gap-2.5 pt-6">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_8px_20px_-8px_rgba(235,10,30,0.7)] transition-colors hover:bg-[#d1081a]"
                    >
                      <MessageCircle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Cotizar</span>
                    </a>
                    <Link
                      href={modelHref}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-black/12 bg-[#F5F6F8] px-4 py-2.5 text-xs font-semibold text-[#0B0C0E] transition-colors hover:border-black/25 hover:bg-[#e8ebf0]"
                    >
                      <span>Ver detalles</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-[#0B0C0E]/60"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
