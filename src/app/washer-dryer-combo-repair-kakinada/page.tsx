import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { ALL_WASHING_MACHINE_SERVICES, FEATURED_SERVICE_CARDS } from "@/data/services";
import { FAQItem } from "@/data/kakinada";
import { buildBreadcrumbSchema, buildFAQSchema, buildServicePageSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ServicePageTemplate, ServiceIssueDetail } from "@/components/ServicePageTemplate";

const PATH = "/washer-dryer-combo-repair-kakinada";
const service = FEATURED_SERVICE_CARDS.find((s) => s.id === "washer-dryer-combo")!;
const relatedItems = ALL_WASHING_MACHINE_SERVICES.filter((s) =>
  [4, 6, 11, 12, 14, 15, 16, 17].includes(s.number)
);

const PAGE_TITLE =
  "Washer Dryer Combo Repair in Kakinada | Doorstep Checkup";
const PAGE_DESCRIPTION =
  "Specialized Washer Dryer Combo Checkup & repair all over Kakinada. Dryer heating duct, blower fan, NTC sensor, condenser cleanout, drum bearings & inverter PCB repair. Discuss pricing directly via Call or WhatsApp.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Washer Dryer Combo Repair Kakinada",
    "Washer Dryer Combo Checkup Kakinada",
    "LG Bosch IFB Washer Dryer Repair Kakinada",
    "Washing Machine Dryer Not Heating Kakinada",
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

const COMBO_ISSUES: ServiceIssueDetail[] = [
  {
    symptom: "Wash Cycle Works, But Clothes Stay Wet & Cold in Dry Mode",
    cause: "Tripped thermal cutoff fuse, burned dryer heating element, or jammed blower fan.",
    fix: "Heating duct continuity test, thermal fuse reset/swap, and blower motor servicing.",
  },
  {
    symptom: "Washer Dryer Stops Mid-Dry With Overheat / Thermistor Error",
    cause: "Lint-choked internal condenser duct or drifted NTC temperature thermistor.",
    fix: "Condenser airway lint cleaning and NTC sensor replacement.",
  },
  {
    symptom: "Inverter Touch Panel Unresponsive or Motor Stalling",
    cause: "Voltage surge on inverter PCB board or Hall-effect motor position sensor fault.",
    fix: "Chip-level inverter PCB diagnostics and direct-drive stator sensor testing.",
  },
  {
    symptom: "Heavy Vibration & Drum Bearing Noise During 1200–1400 RPM Spin",
    cause: "Worn drum bearings, oil seal, or bottom shock absorbers.",
    fix: "Front-load drum bearing, oil seal & hydraulic shock absorber replacement.",
  },
];

const COMBO_FAQS: FAQItem[] = [
  {
    question: "What is included in the Washer Dryer Combo Checkup in Kakinada?",
    answer:
      "We inspect both washing and drying systems: dryer heating coil, thermal cutoff, NTC thermistors, condenser blower fan, lint duct, inverter motor, drum bearings, drain pump, and touch PCB. Discuss pricing directly via Call or WhatsApp.",
  },
  {
    question: "Why do clothes come out damp even after a full Washer Dryer cycle?",
    answer:
      "Lint buildup inside the internal condenser duct blocks hot airflow, or the dryer heater / blower fan stops running. Cleaning the condenser duct and testing the thermal fuse fixes this cleanly.",
  },
  {
    question: "Do you service LG, Bosch, IFB, and Samsung Washer Dryer Combos?",
    answer:
      "Yes. Our senior technicians repair washer-dryer combo units across LG, Bosch, IFB, Samsung, Siemens, and Haier all over Kakinada.",
  },
  {
    question: "Can you descale and remove lint/odor buildup from a washer-dryer combo?",
    answer:
      "Yes! Hard-water descaling and rubber boot + condenser cleaning keeps drying performance efficient and odor-free.",
  },
];

export default function WasherDryerComboPage() {
  return (
    <>
      <JsonLd
        data={[
          buildServicePageSchema(service, PATH, PAGE_TITLE, PAGE_DESCRIPTION),
          buildFAQSchema(COMBO_FAQS),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Washer Dryer Combo Repair Kakinada", path: PATH },
          ]),
        ]}
      />
      <ServicePageTemplate
        breadcrumbLabel="Washer Dryer Combo Repair"
        h1="Washer Dryer Combo Repair in Kakinada — Doorstep Checkup"
        heroSummary="Specialized technicians all over Kakinada for all-in-one Washer Dryer Combo units. Complete dryer heater, blower fan, condenser lint airway, NTC sensor, drum bearing & inverter PCB checkup—discuss pricing directly."
        services={[service]}
        relatedCatalogItems={relatedItems}
        defaultServiceTitle={service.title}
        checklistTitle="Washer Dryer Combo Checkup Scope"
        checklistItems={[
          "Dryer heating element, thermal cutoff & NTC temperature sensor check",
          "Condenser blower fan, lint duct & hot airflow verification",
          "Inverter direct-drive motor, drum bearing & shock absorber check",
          "Drain pump, water inlet valve & door interlock sensor testing",
          "Touch LED inverter PCB error code & tub descaling inspection",
        ]}
        issuesTitle="Washer Dryer Combo Issues We Fix"
        issues={COMBO_ISSUES}
        faqs={COMBO_FAQS}
        faqTitle="Washer Dryer Combo Repair FAQs — Kakinada"
      />
    </>
  );
}
