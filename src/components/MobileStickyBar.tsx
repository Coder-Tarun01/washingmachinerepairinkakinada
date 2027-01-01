import { Phone } from "lucide-react";
import { SITE_CONFIG, buildServiceBookingMessage, buildWhatsAppUrl } from "@/config/site";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export function MobileStickyBar() {
  const whatsappHref = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Checkup")
  );

  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-[0_-4px_20px_rgba(15,23,42,0.12)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5">
        <a
          href={SITE_CONFIG.telLink}
          aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-2.5 py-3 text-xs font-bold text-white transition-colors duration-300 active:bg-slate-800 sm:text-sm"
        >
          <Phone className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
          <span>{SITE_CONFIG.phoneDisplay}</span>
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Send Request on WhatsApp"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#15803D] px-2.5 py-3 text-xs font-bold text-white transition-colors duration-300 active:bg-[#166534] sm:text-sm"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
          <span>WhatsApp Request</span>
        </a>
      </div>
    </div>
  );
}
