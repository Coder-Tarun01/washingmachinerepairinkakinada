import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { ALL_WASHING_MACHINE_SERVICES, FEATURED_SERVICE_CARDS } from "@/data/services";
import { FAQItem } from "@/data/kakinada";
import { buildBreadcrumbSchema, buildFAQSchema, buildServicePageSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ServicePageTemplate, ServiceIssueDetail } from "@/components/ServicePageTemplate";

const PATH = "/front-load-washing-machine-repair-kakinada";
const service = FEATURED_SERVICE_CARDS.find((s) => s.id === "front-load-checkup")!;
const relatedItems = ALL_WASHING_MACHINE_SERVICES.filter((s) =>
  [2, 6, 7, 8, 11, 12, 13, 14, 15, 17].includes(s.number)
);

const PAGE_TITLE =
  "Front Load Washing Machine Repair in Kakinada | Doorstep Checkup";
const PAGE_DESCRIPTION =
  "Certified Fully Automatic Front Load Washing Machine Checkup & repair all over Kakinada. Drum bearing & oil seal replacement, shock absorbers, door lock latch, drain pump & inverter PCB repair. Discuss pricing directly.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Front Load Washing Machine Repair Kakinada",
    "Fully Automatic Front Load Washing Machine Checkup Kakinada",
    "Front Load Drum Bearing Seal Replacement Kakinada",
    "IFB Bosch LG Front Load Repair Kakinada",
  ],
  alternates: {
    canonical: PATH,
  },
  openGraph: {
    url: PATH,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: service.image,
        width: 1248,
        height: 832,
        alt: service.imageAlt,
      },
      SITE_CONFIG.ogImage,
    ],
  },
};

const FRONT_LOAD_ISSUES: ServiceIssueDetail[] = [
  {
    symptom: "Loud Roaring / Airplane Noise During High-Speed Spin",
    cause: "Worn front-load drum bearings and perished rear tub oil seal allowing water seepage.",
    fix: "Full front-load drum bearing & oil seal replacement plus spider shaft inspection.",
  },
  {
    symptom: "Door Locked or Machine Won't Start (dE / F01 / E01 Error)",
    cause: "Faulty PTC thermal door lock switch or misaligned door strike hook.",
    fix: "Door lock / lid switch sensor replacement and hinge alignment.",
  },
  {
    symptom: "Excessive Tub Thumping & Machine Walking Across Floor",
    cause: "Worn bottom hydraulic shock absorbers or snapped drive belt.",
    fix: "Shock absorber pair replacement, drive belt & pulley inspection, and leveling.",
  },
  {
    symptom: "Water Remaining in Drum & Foul Smell in Rubber Gasket",
    cause: "Clogged coin-trap drain pump or hard-water detergent mold inside door boot.",
    fix: "Drain pump motor replacement, drain filter cleanout & tub descaling.",
  },
];

const FRONT_LOAD_FAQS: FAQItem[] = [
  {
    question: "What does the Fully Automatic Front Load Washing Machine Checkup cover?",
    answer:
      "We inspect the drum bearings, spider shaft, shock absorbers, door lock sensor, rubber gasket, drain pump, water inlet valve, heating coil, drive belt, and inverter PCB. Discuss pricing directly via Call or WhatsApp.",
  },
  {
    question: "Why does my front-load washer sound like a jet engine when spinning?",
    answer:
      "That roaring sound is almost always worn drum bearings caused by a failing tub oil seal or hard-water buildup. Replacing the drum bearing & seal kit restores whisper-quiet spinning.",
  },
  {
    question: "Which front-load brands do you repair in Kakinada?",
    answer:
      "We repair IFB, Bosch, LG, Samsung, Siemens, Whirlpool, Haier, Voltas Beko, and Panasonic front-load washing machines all over Kakinada.",
  },
  {
    question: "Can you unlock a jammed front-load washer door filled with water?",
    answer:
      "Yes. We safely drain the water via the emergency drain hose, diagnose the drain pump or door interlock switch, and replace the faulty component.",
  },
];

export default function FrontLoadPage() {
  return (
    <>
      <JsonLd
        data={[
          buildServicePageSchema(service, PATH, PAGE_TITLE, PAGE_DESCRIPTION),
          buildFAQSchema(FRONT_LOAD_FAQS),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Front Load Washing Machine Repair Kakinada", path: PATH },
          ]),
        ]}
      />
      <ServicePageTemplate
        breadcrumbLabel="Front Load Washing Machine Repair"
        h1="Front Load Washing Machine Repair in Kakinada — Doorstep Checkup"
        heroSummary="Expert doorstep technicians all over Kakinada for LG, IFB, Bosch, Samsung & Siemens front-load washers. Drum bearing & seal replacement, shock absorbers, door lock sensors, drain pumps & inverter PCBs—discuss pricing directly."
        services={[service]}
        relatedCatalogItems={relatedItems}
        defaultServiceTitle={service.title}
        checklistTitle="Front Load Checkup & Repair Scope"
        checklistItems={[
          "Drum bearing play, oil seal & spider arm inspection",
          "Door lock interlock sensor & rubber boot gasket test",
          "Hydraulic shock absorbers, drive belt & pulley check",
          "Drain pump motor, coin trap & inlet valve testing",
          "Inverter PCB, NTC heater thermistor & tub descaling check",
        ]}
        issuesTitle="Front Load Washing Machine Issues We Fix"
        issues={FRONT_LOAD_ISSUES}
        faqs={FRONT_LOAD_FAQS}
        faqTitle="Front Load Washing Machine Repair FAQs — Kakinada"
      />
    </>
  );
}
