import { MessageCircle, Search, Wrench } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const STEPS = [
  {
    step: "01",
    title: "Share Washer Details on WhatsApp",
    description:
      "Select your service type, mention your brand or error code, and send your request on WhatsApp or call us directly.",
    icon: MessageCircle,
  },
  {
    step: "02",
    title: "Connect With a Local Technician",
    description:
      "Inti Tarun Services helps connect you with an independent local washing machine technician in Kakinada, subject to availability.",
    icon: Search,
  },
  {
    step: "03",
    title: "Confirm Timing & Charges First",
    description:
      "Discuss visit timing, inspection fees, spare part availability, and repair charges directly with the technician before work begins.",
    icon: Wrench,
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-b border-slate-200 bg-white py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
            How It Works
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl"
          >
            How Inti Tarun Services Connects You With a Technician
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            {SITE_CONFIG.disclaimerShort}
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-sky-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-[#0369A1]">STEP {step}</span>
              </div>
              <h3 className="mt-4 text-base font-extrabold text-[#0F172A]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
