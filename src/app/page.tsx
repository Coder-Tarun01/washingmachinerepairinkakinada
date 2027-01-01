import type { Metadata } from "next";
import { CheckCircle2, Info, Phone, ShieldAlert } from "lucide-react";
import { SITE_CONFIG, buildServiceBookingMessage, buildWhatsAppUrl } from "@/config/site";
import { HOME_FAQS } from "@/data/kakinada";
import { buildBreadcrumbSchema, buildFAQSchema, buildHomeServiceSchema } from "@/lib/schema";
import { getPublishedReviewSummary } from "@/lib/reviews-server";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { HeroBookingCard } from "@/components/HeroBookingCard";
import { HowItWorks } from "@/components/HowItWorks";
import { ServiceCardGrid } from "@/components/ServiceCardGrid";
import { RateCardAndIssues } from "@/components/RateCardAndIssues";
import { BrandStrip } from "@/components/BrandStrip";
import { KakinadaCoverage } from "@/components/KakinadaCoverage";
import { CustomerReviewsSection } from "@/components/CustomerReviewsSection";
import { HelpfulGuides } from "@/components/HelpfulGuides";
import { FaqAccordion } from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: {
    absolute: "Washing Machine Repair in Kakinada | Inti Tarun Services",
  },
  description:
    "Need washing machine repair in Kakinada? Inti Tarun Services connects you with local technicians for repair and maintenance via WhatsApp.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: "Washing Machine Repair in Kakinada | Inti Tarun Services",
    description:
      "Need washing machine repair in Kakinada? Inti Tarun Services connects you with local technicians for repair and maintenance via WhatsApp.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Washing Machine Repair in Kakinada | Inti Tarun Services",
    description:
      "Need washing machine repair in Kakinada? Inti Tarun Services connects you with local technicians for repair and maintenance via WhatsApp.",
  },
};

export default function HomePage() {
  const heroWhatsAppUrl = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Checkup")
  );
  const reviewSummary = getPublishedReviewSummary();

  return (
    <>
      <JsonLd
        data={[
          buildHomeServiceSchema(),
          buildFAQSchema(HOME_FAQS),
          buildBreadcrumbSchema([{ name: "Home", path: "/" }]),
        ]}
      />

      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-sky-50/40 py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="hero-glide-1 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-[#0F172A] sm:text-sm">
                <Info className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                <span>
                  Inti Tarun Services • Independent Local Technicians • WhatsApp Enquiry
                </span>
              </div>

              <h1 className="hero-glide-1 mt-4 text-3xl font-black tracking-tight text-[#0F172A] sm:text-4xl lg:text-[46px] lg:leading-[1.1]">
                Washing Machine Repair in Kakinada
              </h1>

              <p className="hero-glide-2 mt-4 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                Need reliable washing machine service in Kakinada? Inti Tarun Services connects you
                with available independent local technicians for Top Load, Front Load,
                Semi-Automatic, Washer Dryer Combo repair, installation, and washing machine
                maintenance in Kakinada.
              </p>

              <div className="hero-glide-2 mt-6 flex flex-col gap-3 rounded-2xl border border-sky-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-sm font-black tracking-tight text-white sm:text-base">
                    Discuss Directly
                  </span>
                  <span className="rounded-md bg-sky-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-[#0369A1]">
                    No Fixed Online Rate
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-700 sm:text-right sm:text-sm">
                  Confirm availability &amp; charges with the technician before work begins
                </p>
              </div>

              <div className="hero-glide-3 mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors duration-300 hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:text-base"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Send Request on WhatsApp</span>
                </a>
                <a
                  href={SITE_CONFIG.telLink}
                  aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors duration-300 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 sm:text-base"
                >
                  <Phone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span>Call {SITE_CONFIG.phoneDisplay}</span>
                </a>
              </div>

              <div className="hero-glide-3 mt-6 grid grid-cols-1 gap-2.5 text-xs font-semibold text-slate-700 sm:grid-cols-3 sm:text-sm">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                  <span>All 18 Service Requests</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                  <span>No Physical Shop</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                  <span>Subject to Availability</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroBookingCard />
            </div>
          </div>
        </div>
      </section>

      <HowItWorks />
      <ServiceCardGrid />
      <RateCardAndIssues />
      <BrandStrip />
      <KakinadaCoverage />
      <CustomerReviewsSection summary={reviewSummary} />
      <HelpfulGuides />
      <FaqAccordion faqs={HOME_FAQS} />
    </>
  );
}
