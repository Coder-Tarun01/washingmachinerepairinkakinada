import Image from "next/image";
import Link from "next/link";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { SERVICE_COVERAGE_LABEL } from "@/data/kakinada";
import {
  SITE_CONFIG,
  SISTER_WEBSITES,
  buildServiceBookingMessage,
  buildWhatsAppUrl,
} from "@/config/site";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const SERVICE_LINKS = [
  {
    label: "Top Load Washing Machine Repair",
    href: "/top-load-washing-machine-repair-kakinada",
  },
  {
    label: "Front Load Washing Machine Repair",
    href: "/front-load-washing-machine-repair-kakinada",
  },
  {
    label: "Semi-Automatic Washing Machine Repair",
    href: "/semi-automatic-washing-machine-repair-kakinada",
  },
  {
    label: "Washer Dryer Combo Repair",
    href: "/washer-dryer-combo-repair-kakinada",
  },
  {
    label: "Installation, Descaling & Hose Setup",
    href: "/washing-machine-installation-kakinada",
  },
  {
    label: "Blog & Washer Care Guides",
    href: "/blog",
  },
  {
    label: "Contact & WhatsApp Enquiry",
    href: "/contact",
  },
];

export function Footer() {
  const defaultWhatsapp = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Checkup")
  );
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] pb-24 text-slate-300 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-lg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Image
                src={SITE_CONFIG.logoPath}
                alt={`${SITE_CONFIG.brandName} logo`}
                width={60}
                height={40}
                className="h-10 w-[60px] shrink-0 rounded-lg bg-black object-contain ring-1 ring-slate-700"
              />
              <span className="text-base font-extrabold tracking-tight">
                {SITE_CONFIG.brandName}
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {SITE_CONFIG.disclaimerShort}
            </p>
            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={SITE_CONFIG.telLink}
                  aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-bold text-white transition-colors duration-300 hover:border-sky-400 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <Phone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span>{SITE_CONFIG.phoneDisplay}</span>
                </a>
                <a
                  href={defaultWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Send Request on WhatsApp from footer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-3 py-2 text-xs font-bold text-white transition-colors duration-300 hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
              <p className="flex items-center gap-2 text-xs text-slate-300">
                <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>{SITE_CONFIG.serviceHours}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Service Pages &amp; Guides
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-slate-300 transition-colors duration-300 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Service Coverage
            </h3>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <span>
                <strong className="text-white">{SERVICE_COVERAGE_LABEL}</strong> — Online WhatsApp
                coordination for washing machine repair, service, installation, and maintenance
                across Kakinada, subject to independent technician availability.
              </span>
            </p>
            <p className="mt-3 text-xs font-semibold text-sky-300">
              No physical shop • Confirm timing &amp; charges before work begins
            </p>

            <div className="mt-6 border-t border-slate-800 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-white">
                Other Appliance Services in Kakinada
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {SISTER_WEBSITES.map((site) => (
                  <li key={site.href}>
                    <a
                      href={site.href}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1.5 rounded-sm text-slate-300 transition-colors duration-300 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      <span>{site.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>© {currentYear} {SITE_CONFIG.brandName}. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span>Operated by:</span>
            <a
              href={SITE_CONFIG.creditUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-sky-300 underline underline-offset-2 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Image
                src={SITE_CONFIG.logoPath}
                alt="Inti Tarun Services logo"
                width={24}
                height={16}
                className="h-4 w-6 rounded-xs bg-black object-contain ring-1 ring-slate-700"
              />
              <span>{SITE_CONFIG.creditLabel}</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
