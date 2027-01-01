import { Clock, MapPin, Phone } from "lucide-react";
import { COVERAGE_SEGMENTS, SERVICE_COVERAGE_LABEL } from "@/data/kakinada";
import { SITE_CONFIG, buildServiceBookingMessage, buildWhatsAppUrl } from "@/config/site";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export function KakinadaCoverage() {
  return (
    <section id="coverage" className="border-t border-slate-200 bg-white py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {SERVICE_COVERAGE_LABEL}
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Connect With a Washing Machine Technician in Kakinada
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Share your area or landmark anywhere in Kakinada on WhatsApp. Inti Tarun Services
              has no physical shop and coordinates requests online with independent local
              technicians, subject to availability.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={SITE_CONFIG.telLink}
                aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Phone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>{SITE_CONFIG.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  buildServiceBookingMessage("Washing Machine Checkup", SERVICE_COVERAGE_LABEL)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Share Location on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {COVERAGE_SEGMENTS.map((segment) => {
                const whatsappHref = buildWhatsAppUrl(
                  buildServiceBookingMessage("Washing Machine Checkup", SERVICE_COVERAGE_LABEL)
                );
                return (
                  <a
                    key={segment.title}
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Send WhatsApp request for ${segment.title}`}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-all duration-300 hover:border-sky-300 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#0369A1]">
                          {segment.title}
                        </h3>
                        <MapPin
                          className="h-4 w-4 shrink-0 text-[#0284C7]"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {segment.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                      <Clock className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span>All Over Kakinada • Subject to Availability</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
