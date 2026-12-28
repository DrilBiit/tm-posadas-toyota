import { ArrowUpRight, MessageCircle, ShieldCheck } from "lucide-react";
import {
  buildTmsaWhatsAppUrl,
  TMSA_BRANCHES,
  TmsaBranchId,
  TOYOTA_PLAN_VERSIONS,
} from "@/data/tmsa";
import { VehiclePhoto } from "./VehiclePhoto";

interface ToyotaPlanSectionProps {
  selectedBranch: TmsaBranchId;
}

export function ToyotaPlanSection({ selectedBranch }: ToyotaPlanSectionProps) {
  const branch = TMSA_BRANCHES[selectedBranch];

  return (
    <section
      id="toyota-plan"
      aria-labelledby="toyota-plan-heading"
      className="relative overflow-hidden bg-[#0B0C0E] px-4 py-20 text-[#F5F6F8] sm:px-6 md:py-28"
    >
      {/* Subtle Toyota Red ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#EB0A1E]/[0.09] blur-[120px]"
      />

      <div className="relative mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#F5F6F8]/80 uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#EB0A1E]"
              />
              Plan de Ahorro Oficial
            </div>
            <h2
              id="toyota-plan-heading"
              className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] leading-[1.06] font-bold tracking-tight text-[#F5F6F8]"
            >
              Toyota <span className="text-[#EB0A1E]">Plan</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F5F6F8]/68 sm:text-[15px]">
              Financiación directa de fábrica en modalidades{" "}
              <strong className="font-semibold text-[#F5F6F8]">70/30</strong> y{" "}
              <strong className="font-semibold text-[#F5F6F8]">100%</strong>.
              Consultá las 9 versiones activas y simulá tu suscripción con un
              asesor de TM S.A. {branch.name}.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs text-[#F5F6F8]/75">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[#EB0A1E]"
              aria-hidden="true"
            />
            <span>Valores de referencia Cuota 1 · Sin gastos ocultos</span>
          </div>
        </div>

        {/* 9 Exact Real Toyota Plan Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TOYOTA_PLAN_VERSIONS.map((plan) => {
            const isFull = plan.planType === "100%";
            const whatsappUrl = buildTmsaWhatsAppUrl(
              `Toyota Plan ${plan.planType} · ${plan.name} (Cuota 1: ${plan.firstInstallment}) · Sucursal ${branch.name}`
            );

            return (
              <article
                key={plan.id}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/25 hover:bg-white/[0.04]"
              >
                <div>
                  {/* Top row: Subtle vehicle thumbnail + Plan badge */}
                  <div className="flex items-start gap-4">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#14171F]">
                      <VehiclePhoto
                        src={`/images/modelos/${plan.modelId}.webp`}
                        alt={`Toyota ${plan.modelLabel} - ${plan.name}`}
                        fallbackLabel={plan.modelLabel}
                        fallbackSublabel="0KM"
                        fit="contain"
                        variant="dark"
                        sizes="112px"
                        className="h-full w-full"
                        imgClassName="p-2 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] uppercase ${
                            isFull
                              ? "border-[#EB0A1E]/55 bg-[#EB0A1E]/20 text-[#ff939d]"
                              : "border-white/20 bg-white/10 text-[#F5F6F8]/88"
                          }`}
                        >
                          PLAN {plan.planType}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-[15px] font-bold leading-snug tracking-wide text-[#F5F6F8]">
                        {plan.name}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-medium tracking-[0.16em] text-[#F5F6F8]/55 uppercase">
                      Cuota 1
                    </span>
                    <span className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight tabular-nums text-[#F5F6F8]">
                      {plan.firstInstallment}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <a
                      href={plan.subscriptionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_8px_22px_-10px_rgba(235,10,30,0.85)] transition-all hover:bg-[#ff1b2f]"
                    >
                      <span>Suscripción Online</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#F5F6F8] transition-all hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
                    >
                      <MessageCircle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Consultar por WhatsApp</span>
                    </a>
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
