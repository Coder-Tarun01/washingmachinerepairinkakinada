import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, Info, MapPin, Phone, ShieldAlert } from "lucide-react";
import { SITE_CONFIG, buildServiceBookingMessage, buildWhatsAppUrl } from "@/config/site";
import { SERVICE_COVERAGE_LABEL } from "@/data/kakinada";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { HeroBookingCard } from "@/components/HeroBookingCard";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const PATH = "/contact";
const PAGE_TITLE = "Contact & WhatsApp Enquiry | Washing Machine Repair in Kakinada";
const PAGE_DESCRIPTION =
  "Contact Inti Tarun Services on WhatsApp or phone to request a local independent washing machine technician in Kakinada. No physical shop — confirm availability and charges before work begins.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PATH,
  },
  openGraph: {
    url: PATH,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function ContactPage() {
  const directWhatsApp = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Checkup")
  );

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact & WhatsApp Enquiry", path: PATH },
        ])}
      />

      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-600"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-sm text-[#0369A1] transition-colors duration-300 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-800">Contact &amp; WhatsApp Enquiry</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <span className="hero-glide-1 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                Inti Tarun Services • WhatsApp Enquiry
              </span>

              <h1 className="hero-glide-1 mt-4 text-3xl font-black tracking-tight text-[#0F172A] sm:text-4xl">
                Contact Inti Tarun Services — Kakinada
              </h1>

              <p className="hero-glide-2 mt-4 text-base leading-relaxed text-slate-700">
                Select a service option to prepare a pre-filled WhatsApp enquiry, or call us
                directly. Inti Tarun Services connects customers with independent local technicians
                in Kakinada, subject to availability.
              </p>

              <div className="hero-glide-3 mt-6 grid gap-4 sm:grid-cols-2">
                <a
                  href={SITE_CONFIG.telLink}
                  aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-300 hover:border-sky-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Phone Enquiry</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-sky-400">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-lg font-black text-[#0F172A]">
                      {SITE_CONFIG.phoneDisplay}
                    </span>
                  </div>
                  <span className="mt-2 text-xs font-semibold text-slate-600">
                    Tap to call and check technician availability
                  </span>
                </a>

                <a
                  href={directWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Send Request on WhatsApp"
                  className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs transition-all duration-300 hover:border-emerald-400 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>WhatsApp Request</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#15803D] text-white">
                      <WhatsAppIcon className="h-5 w-5" />
                    </span>
                    <span className="text-lg font-black text-[#0F172A]">WhatsApp</span>
                  </div>
                  <span className="mt-2 text-xs font-semibold text-emerald-900">
                    Share washer details — enquiry only
                  </span>
                </a>
              </div>

              <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">Enquiry Hours</h2>
                    <p className="text-sm text-slate-600">
                      {SITE_CONFIG.serviceHours} (Technician visit timing depends on availability)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">Service Area</h2>
                    <p className="text-sm text-slate-600">
                      {SERVICE_COVERAGE_LABEL} — Online coordination with independent local
                      technicians.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldAlert
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#0369A1]"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">No Physical Shop</h2>
                    <p className="text-sm text-slate-600">{SITE_CONFIG.disclaimerShort}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      Confirm Charges Before Work Begins
                    </h2>
                    <p className="text-sm text-slate-600">
                      Sending a WhatsApp request does not confirm a booking. Discuss expected
                      inspection fees, parts, and repair charges directly with the technician
                      before approving any work.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroBookingCard />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
