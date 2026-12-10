import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { ALL_WASHING_MACHINE_SERVICES, FEATURED_SERVICE_CARDS } from "@/data/services";
import { FAQItem } from "@/data/kakinada";
import { buildBreadcrumbSchema, buildFAQSchema, buildServicePageSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ServicePageTemplate, ServiceIssueDetail } from "@/components/ServicePageTemplate";

const PATH = "/semi-automatic-washing-machine-repair-kakinada";
const service = FEATURED_SERVICE_CARDS.find((s) => s.id === "semi-automatic-checkup")!;
const relatedItems = ALL_WASHING_MACHINE_SERVICES.filter((s) =>
  [3, 6, 9, 13, 15, 16, 18].includes(s.number)
);

const PAGE_TITLE =
  "Semi-Automatic Washing Machine Repair in Kakinada | Doorstep Service";
const PAGE_DESCRIPTION =
  "Fast Semi-Automatic Washing Machine Checkup & repair all over Kakinada. Wash motor & spin motor rewinding, timer switches, spin lid brake, drive belt, pulsator gearbox & drain pipe replacement. Discuss pricing directly.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Semi Automatic Washing Machine Repair Kakinada",
    "Semi-Automatic Washing Machine Checkup Kakinada",
    "Twin Tub Washing Machine Motor Repair Kakinada",
    "Spin Motor Rewinding Kakinada",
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

const SEMI_AUTO_ISSUES: ServiceIssueDetail[] = [
  {
    symptom: "Wash Tub Humming But Pulsator Won't Rotate",
    cause: "Weak dual capacitor, slipped drive belt, or seized wash gearbox shaft.",
    fix: "Capacitor swap, drive belt & pulley replacement, or wash motor servicing.",
  },
  {
    symptom: "Spin Dryer Tub Not Rotating or Slow Spinning",
    cause: "Faulty spin lid safety switch, snapped brake cable, or water-damaged spin motor.",
    fix: "Lid switch adjustment, spin tub seal replacement & spin motor repair/rewinding.",
  },
  {
    symptom: "Water Continuously Draining Out During Wash",
    cause: "Lint/coin stuck under drain bellows rubber valve or broken drain selector cord.",
    fix: "Drain bellows assembly cleaning/replacement and flexible drain pipe swap.",
  },
  {
    symptom: "Wash or Spin Timer Knob Stuck / Not Clicking",
    cause: "Stripped mechanical timer gears or corroded selector contacts.",
    fix: "Exact-match wash/spin timer replacement on site.",
  },
];

const SEMI_AUTO_FAQS: FAQItem[] = [
  {
    question: "What is covered in the Semi-Automatic Washing Machine Checkup?",
    answer:
      "We inspect both wash and spin motors, dual capacitors, wash/spin timer switches, pulsator gearbox, drive belt & pulley, spin lid brake switch, drain valve bellows, and drain pipes. Discuss pricing directly via Call or WhatsApp.",
  },
  {
    question: "Can you repair or rewind a burned spin motor on a twin-tub washer?",
    answer:
      "Yes. If water leaked past the spin tub seal into the spin motor, we handle spin tub seal replacement along with main wash/spin motor repair or copper rewinding.",
  },
  {
    question: "Why does my semi-automatic machine leak water from the drain pipe while washing?",
    answer:
      "Usually a small coin, pin, or hardened lint prevents the drain bellows rubber flap from sealing cleanly, or the drain bellows has cracked. We replace it cleanly at your home.",
  },
  {
    question: "Do you repair all semi-automatic brands all over Kakinada?",
    answer:
      "Yes, including LG, Whirlpool, Samsung, Godrej, Haier, Voltas Beko, and Panasonic twin-tub models all over Kakinada.",
  },
];

export default function SemiAutomaticPage() {
  return (
    <>
      <JsonLd
        data={[
          buildServicePageSchema(service, PATH, PAGE_TITLE, PAGE_DESCRIPTION),
          buildFAQSchema(SEMI_AUTO_FAQS),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Semi-Automatic Washing Machine Repair Kakinada", path: PATH },
          ]),
        ]}
      />
      <ServicePageTemplate
        breadcrumbLabel="Semi-Automatic Washing Machine Repair"
        h1="Semi-Automatic Washing Machine Repair in Kakinada — 60-Min Service"
        heroSummary="Reliable doorstep repair all over Kakinada for twin-tub Semi-Automatic washing machines. We fix wash & spin motors, timers, drive belts, spin lid brakes, pulsators, and drain valves—discuss pricing directly."
        services={[service]}
        relatedCatalogItems={relatedItems}
        defaultServiceTitle={service.title}
        checklistTitle="Semi-Automatic Checkup & Repair Scope"
        checklistItems={[
          "Main wash motor, spin dryer motor & dual capacitor testing",
          "Mechanical wash timer, spin timer & selector switch check",
          "Drive belt, pulley & pulsator gearbox inspection",
          "Spin lid safety switch, brake cable & buffer seal test",
          "Drain bellows valve & outlet drain pipe leak inspection",
        ]}
        issuesTitle="Semi-Automatic Washer Faults We Fix"
        issues={SEMI_AUTO_ISSUES}
        faqs={SEMI_AUTO_FAQS}
        faqTitle="Semi-Automatic Washing Machine Repair FAQs — Kakinada"
      />
    </>
  );
}
