"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Phone, Wrench } from "lucide-react";
import {
  ALL_WASHING_MACHINE_SERVICES,
  COMMON_ISSUES,
  RepairServiceItem,
} from "@/data/services";
import { SITE_CONFIG, buildServiceBookingMessage, buildWhatsAppUrl } from "@/config/site";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

type CategoryTab = "All" | RepairServiceItem["category"];

const TABS: CategoryTab[] = [
  "All",
  "Checkup & Setup",
  "Drainage & Water",
  "Drum & Mechanical",
  "Motors & Electronics",
];

export function RateCardAndIssues() {
  const [activeTab, setActiveTab] = useState<CategoryTab>("All");

  const filteredServices =
    activeTab === "All"
      ? ALL_WASHING_MACHINE_SERVICES
      : ALL_WASHING_MACHINE_SERVICES.filter((item) => item.category === activeTab);

  const generalWhatsApp = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Inspection")
  );

  return (
    <section id="all-services" className="border-y border-slate-200 bg-white py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Complete 18-Service Request List
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Washing Machine Repairs, Maintenance &amp; Checkups You Can Request
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Discuss charges directly on Call or WhatsApp. Confirm inspection fees, spare part
              availability, and repair costs with the independent technician before any work
              begins.
            </p>

            {/* Interactive Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter washing machine services by category"
              className="mt-5 flex flex-wrap gap-2"
            >
              {TABS.map((tab) => {
                const isSelected = activeTab === tab;
                const count =
                  tab === "All"
                    ? ALL_WASHING_MACHINE_SERVICES.length
                    : ALL_WASHING_MACHINE_SERVICES.filter((s) => s.category === tab).length;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 sm:text-sm ${
                      isSelected
                        ? "bg-[#0F172A] text-white shadow-xs"
                        : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-white hover:text-[#0369A1]"
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70">
              <div className="grid grid-cols-12 border-b border-slate-200 bg-[#0F172A] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white sm:px-5">
                <div className="col-span-8">Service / Issue Type</div>
                <div className="col-span-4 text-right">Enquiry</div>
              </div>
              <ul className="divide-y divide-slate-200">
                {filteredServices.map((item) => {
                  const itemWhatsApp = buildWhatsAppUrl(buildServiceBookingMessage(item.title));
                  return (
                    <li
                      key={item.number}
                      className="grid grid-cols-12 items-center gap-2 bg-white px-4 py-3.5 transition-colors duration-300 hover:bg-slate-50 sm:px-5"
                    >
                      <div className="col-span-8 pr-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#0369A1]">
                            #{item.number.toString().padStart(2, "0")}
                          </span>
                          <span className="text-sm font-bold text-[#0F172A]">{item.title}</span>
                          <span className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0369A1]">
                            {item.tag}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{item.details}</p>
                      </div>
                      <div className="col-span-4 text-right">
                        <a
                          href={itemWhatsApp}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Request ${item.title} on WhatsApp`}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-[#15803D] ring-1 ring-emerald-200 transition-colors duration-300 hover:bg-[#15803D] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Discuss Directly</span>
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs font-medium text-[#0F172A] sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                Confirm charges &amp; spare part details directly with the technician before work starts
              </span>
              <a
                href={generalWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-bold text-[#15803D] underline underline-offset-2 hover:text-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                Send Request on WhatsApp →
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-slate-800 bg-[#0F172A] p-6 text-white shadow-lg">
              <div className="flex items-center gap-2 text-sky-400">
                <Wrench className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Issue Checklist
                </span>
              </div>
              <h3 className="mt-2 text-xl font-extrabold text-white">
                Common Washing Machine Issues
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Share the symptoms or error codes below on WhatsApp so we can help connect you with
                an available independent local technician in Kakinada.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {COMMON_ISSUES.map((issue) => (
                  <div
                    key={issue.title}
                    className="rounded-xl border border-slate-800 bg-slate-800/60 p-3.5 transition-colors duration-300 hover:border-sky-500/40"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                      <h4 className="text-sm font-bold text-white">{issue.title}</h4>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {issue.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Confirm availability first
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href={SITE_CONFIG.telLink}
                    aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                    className="inline-flex items-center gap-1.5 rounded-sm font-bold text-sky-300 transition-colors duration-300 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{SITE_CONFIG.phoneDisplay}</span>
                  </a>
                  <a
                    href={generalWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Send washing machine inspection request on WhatsApp"
                    className="inline-flex items-center gap-1.5 rounded-sm font-bold text-emerald-400 transition-colors duration-300 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
