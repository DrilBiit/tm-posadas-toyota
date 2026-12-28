import {
  Award,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  buildTmsaWhatsAppUrl,
  TMSA_BRANCHES,
  TMSA_CERTIFICATIONS,
  TMSA_COMPANY_NAME,
  TMSA_EMAIL,
  TMSA_EMAIL_HREF,
  TMSA_GROUP_NAME,
  TMSA_HISTORY,
  TMSA_HOURS,
  TMSA_OFFICIAL_SITE,
  TMSA_PHONE_DISPLAY,
  TMSA_PHONE_HREF,
  TMSA_SOCIAL_LINKS,
  TmsaBranchId,
} from "@/data/tmsa";

interface SiteFooterProps {
  selectedBranch: TmsaBranchId;
}

const FOOTER_LINKS = [
  { label: "Showroom Hilux 2027", href: "/#showroom-hero" },
  { label: "Catálogo 0km", href: "/#catalogo-0km" },
  { label: "Toyota Plan", href: "/#toyota-plan" },
  { label: "Usados Multimarca", href: "/#usados-multimarca" },
  { label: "Ecosistema TM S.A.", href: "/#ecosistema" },
];

export function SiteFooter({ selectedBranch }: SiteFooterProps) {
  const branch = TMSA_BRANCHES[selectedBranch];
  const whatsappUrl = buildTmsaWhatsAppUrl(
    `Contacto general TM S.A. · Sucursal ${branch.name}`
  );

  return (
    <footer
      id="contacto"
      className="border-t border-white/10 bg-[#07080A] px-4 pt-16 pb-10 text-[#F5F6F8] sm:px-6"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a
              href="/#showroom-hero"
              className="inline-flex items-center gap-2.5"
              aria-label="TM S.A. Toyota Misiones - Volver arriba"
            >
              <span
                aria-hidden="true"
                className="h-6 w-1 rounded-full bg-[#EB0A1E]"
              />
              <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.14em] text-[#F5F6F8]">
                TM S.A.
              </span>
              <span aria-hidden="true" className="h-5 w-px bg-white/25" />
              <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-[0.2em] text-[#F5F6F8]/90">
                TOYOTA
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F5F6F8]/72">
              {TMSA_COMPANY_NAME} ({TMSA_GROUP_NAME}).
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#F5F6F8]/55">
              {TMSA_HISTORY}.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#EB0A1E] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#ff1b2f]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Comercial</span>
              </a>
              <a
                href={TMSA_PHONE_HREF}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-[#F5F6F8] transition-colors hover:bg-white/10"
              >
                <Phone className="h-3.5 w-3.5 text-[#EB0A1E]" aria-hidden="true" />
                <span className="tabular-nums">{TMSA_PHONE_DISPLAY}</span>
              </a>
              <a
                href={TMSA_EMAIL_HREF}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-[#F5F6F8]/90 transition-colors hover:bg-white/10"
              >
                <Mail className="h-3.5 w-3.5 text-[#EB0A1E]" aria-hidden="true" />
                <span>{TMSA_EMAIL}</span>
              </a>
            </div>

            {/* Redes Sociales y Certificaciones Oficiales */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <a
                href={TMSA_SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-[#F5F6F8]/82 transition-colors hover:border-white/35 hover:text-white"
              >
                <span>Instagram</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={TMSA_SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-[#F5F6F8]/82 transition-colors hover:border-white/35 hover:text-white"
              >
                <span>Facebook</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              {TMSA_CERTIFICATIONS.map((cert) => (
                <a
                  key={cert.id}
                  href={cert.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={cert.description}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EB0A1E]/35 bg-[#EB0A1E]/10 px-3 py-1.5 text-[11px] font-semibold text-[#F5F6F8] transition-colors hover:border-[#EB0A1E] hover:bg-[#EB0A1E]/25"
                >
                  <Award className="h-3 w-3 text-[#EB0A1E]" aria-hidden="true" />
                  <span>{cert.label}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.18em] text-[#F5F6F8]/55 uppercase">
              Secciones
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-[#F5F6F8]/72 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Posadas & Eldorado Branches */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {(["posadas", "eldorado"] as TmsaBranchId[]).map((id) => {
              const item = TMSA_BRANCHES[id];
              return (
                <div
                  key={id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#EB0A1E] uppercase">
                    {item.label}
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#F5F6F8]">
                    {item.name}
                  </h3>
                  <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#F5F6F8]/78">
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]"
                      aria-hidden="true"
                    />
                    <span>{item.address}</span>
                  </p>
                  <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#F5F6F8]/62">
                    <Clock
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5F6F8]/45"
                      aria-hidden="true"
                    />
                    <span>{TMSA_HOURS}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#F5F6F8]/48 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {TMSA_COMPANY_NAME} · {TMSA_GROUP_NAME}.
          </p>
          <a
            href={TMSA_OFFICIAL_SITE}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#F5F6F8]"
          >
            tmsa.com.ar
          </a>
        </div>
      </div>
    </footer>
  );
}
