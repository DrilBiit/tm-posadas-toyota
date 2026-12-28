import { Calendar, Gauge, MessageCircle, Tag } from "lucide-react";
import {
  buildTmsaWhatsAppUrl,
  TMSA_BRANCHES,
  TmsaBranchId,
  USED_VEHICLES,
} from "@/data/tmsa";
import { VehiclePhoto } from "./VehiclePhoto";

interface UsedVehiclesSectionProps {
  selectedBranch: TmsaBranchId;
}

export function UsedVehiclesSection({
  selectedBranch,
}: UsedVehiclesSectionProps) {
  const branch = TMSA_BRANCHES[selectedBranch];

  return (
    <section
      id="usados-multimarca"
      aria-labelledby="usados-heading"
      className="bg-[#ECEEF2] px-4 py-20 text-[#0B0C0E] sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#0B0C0E]/70 uppercase shadow-xs">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#EB0A1E]"
            />
            Stock Certificado TM S.A.
          </div>
          <h2
            id="usados-heading"
            className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] leading-[1.06] font-bold tracking-tight text-[#0B0C0E]"
          >
            Usados <span className="text-[#EB0A1E]">Multimarca</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#0B0C0E]/68 sm:text-[15px]">
            Unidades seleccionadas, revisadas por nuestro equipo técnico y con
            respaldo comercial de TM S.A. en {branch.name}.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {USED_VEHICLES.map((vehicle) => {
            const hasDiscount = Boolean(vehicle.previousPrice);
            const whatsappUrl = buildTmsaWhatsAppUrl(
              `Usado Multimarca ${vehicle.name} (${vehicle.year} · ${vehicle.km} · ${vehicle.price}) · Sucursal ${branch.name}`
            );

            return (
              <article
                key={vehicle.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-black/[0.07] bg-white shadow-[0_10px_28px_-18px_rgba(11,12,14,0.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(11,12,14,0.24)]"
              >
                {/* Used Vehicle Photo Container (object-cover + subtle #EAECEF fallback) */}
                <div className="relative h-52 w-full overflow-hidden bg-gradient-to-br from-[#F4F5F7] via-[#EAECEF] to-[#DFE3EA]">
                  <VehiclePhoto
                    src={`/images/usados/${vehicle.id}.webp`}
                    alt={`${vehicle.name} ${vehicle.year}`}
                    fallbackLabel={vehicle.name}
                    fallbackSublabel={`${vehicle.brand} · ${vehicle.year}`}
                    fit="cover"
                    variant="light"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                  />

                  <span className="pointer-events-none absolute top-3.5 left-4 z-10 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] text-[#0B0C0E]/80 uppercase backdrop-blur-xs">
                    {vehicle.brand}
                  </span>

                  {hasDiscount && (
                    <span className="pointer-events-none absolute top-3.5 right-4 z-10 inline-flex items-center gap-1 rounded-full bg-[#EB0A1E] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm">
                      <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                      Precio rebajado
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold leading-snug tracking-tight text-[#0B0C0E]">
                    {vehicle.name}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#0B0C0E]/70">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F6F8] px-3 py-1 font-medium tabular-nums">
                      <Calendar
                        className="h-3.5 w-3.5 text-[#EB0A1E]"
                        aria-hidden="true"
                      />
                      {vehicle.year}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F6F8] px-3 py-1 font-medium tabular-nums">
                      <Gauge
                        className="h-3.5 w-3.5 text-[#EB0A1E]"
                        aria-hidden="true"
                      />
                      {vehicle.km}
                    </span>
                  </div>

                  <div className="mt-auto border-t border-black/[0.08] pt-4">
                    <div className="mt-4 flex min-h-[4.25rem] flex-col justify-end">
                      {vehicle.previousPrice && (
                        <span className="text-xs font-medium text-[#0B0C0E]/45 line-through tabular-nums">
                          Antes {vehicle.previousPrice}
                        </span>
                      )}
                      <span className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight tabular-nums text-[#0B0C0E]">
                        {vehicle.price}
                      </span>
                      <span className="mt-1 text-[11px] font-medium text-[#0B0C0E]/58 tabular-nums">
                        Sin imp. nac.: {vehicle.priceWithoutNationalTaxes}
                      </span>
                    </div>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0B0C0E] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#EB0A1E]"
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
