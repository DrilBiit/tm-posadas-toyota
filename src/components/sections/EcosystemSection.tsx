import {
  ArrowUpRight,
  CalendarClock,
  CarFront,
  MessageCircle,
  Phone,
  ShoppingBag,
  Sparkles,
  WalletCards,
} from "lucide-react";
import {
  buildTmsaWhatsAppUrl,
  ECOSYSTEM_ITEMS,
  EcosystemItem,
  TMSA_BRANCHES,
  TmsaBranchId,
} from "@/data/tmsa";
import { VehiclePhoto } from "./VehiclePhoto";

interface EcosystemSectionProps {
  selectedBranch: TmsaBranchId;
}

function getIcon(icon: EcosystemItem["icon"]) {
  switch (icon) {
    case "plan":
      return WalletCards;
    case "kinto":
      return CarFront;
    case "estore":
      return ShoppingBag;
    case "service":
    default:
      return CalendarClock;
  }
}

export function EcosystemSection({ selectedBranch }: EcosystemSectionProps) {
  const branch = TMSA_BRANCHES[selectedBranch];

  return (
    <section
      id="ecosistema"
      aria-labelledby="ecosistema-heading"
      className="relative overflow-hidden bg-[#0B0C0E] px-4 py-20 text-[#F5F6F8] sm:px-6 md:py-28"
    >
      {/* Subtle architectural ambient gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-[380px] w-[520px] rounded-full bg-[#EB0A1E]/[0.07] blur-[130px]"
      />

      <div className="relative mx-auto max-w-[1440px]">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#F5F6F8]/80 uppercase">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#EB0A1E]"
            />
            Servicios Integrales
          </div>
          <h2
            id="ecosistema-heading"
            className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] leading-[1.06] font-bold tracking-tight text-[#F5F6F8]"
          >
            Ecosistema{" "}
            <span className="text-[#EB0A1E]">Toyota Misiones</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F5F6F8]/68 sm:text-[15px]">
            Todo lo que necesitás para comprar, financiar, moverte y mantener tu
            Toyota en un solo lugar.
          </p>
        </div>

        {/* Asymmetric 4-card glassmorphism Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {ECOSYSTEM_ITEMS.map((item, idx) => {
            const Icon = getIcon(item.icon);
            const isLarge = idx === 0 || idx === 3;
            const whatsappHref = buildTmsaWhatsAppUrl(
              `${item.whatsappDetail} · Sucursal ${branch.name}`
            );
            const href = item.targetSection
              ? item.targetSection
              : item.ctaHref
                ? item.ctaHref
                : whatsappHref;
            const isExternal = !item.targetSection;
            const isDirectWebLink = Boolean(item.ctaHref);

            return (
              <article
                key={item.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-[#0B0C0E] p-7 backdrop-blur-xl transition-all duration-300 hover:border-white/30 ${
                  idx === 0
                    ? "lg:col-span-2 lg:min-h-[300px]"
                    : idx === 3
                      ? "lg:col-span-2 lg:min-h-[260px]"
                      : "lg:min-h-[280px]"
                }`}
              >
                {/* Background Editorial Image Layer */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 opacity-35 transition-opacity duration-500 group-hover:opacity-50"
                >
                  <VehiclePhoto
                    src={item.imageSrc}
                    alt=""
                    fallbackLabel={item.title}
                    fit="cover"
                    variant="bento"
                    sizes={
                      isLarge
                        ? "(max-width: 1024px) 100vw, 66vw"
                        : "(max-width: 1024px) 100vw, 33vw"
                    }
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                {/* Dark Legibility Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/82 to-transparent"
                />

                <div className="relative z-10 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-[#EB0A1E] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.2em] text-[#F5F6F8]/35">
                      0{idx + 1}
                    </span>
                  </div>

                  <p className="mt-6 text-[10px] font-semibold tracking-[0.2em] text-[#EB0A1E] uppercase">
                    {item.eyebrow}
                  </p>
                  <h3
                    className={`mt-2 font-[family-name:var(--font-display)] font-bold tracking-tight text-[#F5F6F8] ${
                      isLarge ? "text-2xl sm:text-[28px]" : "text-xl sm:text-2xl"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#F5F6F8]/72">
                    {item.description}
                  </p>

                  {item.highlights && item.highlights.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {item.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#F5F6F8]/88 tabular-nums"
                        >
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.benefitNote && (
                    <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-[#F5F6F8]/82">
                      <Sparkles
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]"
                        aria-hidden="true"
                      />
                      <span>{item.benefitNote}</span>
                    </p>
                  )}

                  {item.externalLinks && item.externalLinks.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.externalLinks.map((ext) => (
                        <a
                          key={ext.href}
                          href={ext.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-[#F5F6F8]/90 transition-colors hover:border-[#EB0A1E] hover:bg-[#EB0A1E]/20 hover:text-white"
                        >
                          <span>{ext.label}</span>
                          <ArrowUpRight
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5">
                  <a
                    href={href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition-all ${
                      idx === 0 || isDirectWebLink
                        ? "bg-[#EB0A1E] text-white shadow-[0_8px_24px_-8px_rgba(235,10,30,0.85)] hover:bg-[#ff1b2f]"
                        : "border border-white/15 bg-white/[0.07] text-[#F5F6F8] hover:border-[#EB0A1E] hover:bg-[#EB0A1E] hover:text-white"
                    }`}
                  >
                    {isExternal && !isDirectWebLink ? (
                      <MessageCircle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{item.ctaLabel}</span>
                    {(!isExternal || isDirectWebLink) && (
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </a>

                  {item.phoneDisplay && item.phoneHref && (
                    <a
                      href={item.phoneHref}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-[#F5F6F8]/90 transition-colors hover:bg-white/10"
                    >
                      <Phone
                        className="h-3.5 w-3.5 shrink-0 text-[#EB0A1E]"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">{item.phoneDisplay}</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
