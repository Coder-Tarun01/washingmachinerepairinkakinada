import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { ALL_WASHING_MACHINE_SERVICES, FEATURED_SERVICE_CARDS } from "@/data/services";
import { FAQItem } from "@/data/kakinada";
import { buildBreadcrumbSchema, buildFAQSchema, buildServicePageSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ServicePageTemplate, ServiceIssueDetail } from "@/components/ServicePageTemplate";

const PATH = "/top-load-washing-machine-repair-kakinada";
const service = FEATURED_SERVICE_CARDS.find((s) => s.id === "top-load-checkup")!;
const relatedItems = ALL_WASHING_MACHINE_SERVICES.filter((s) =>
  [1, 6, 7, 8, 9, 10, 12, 14, 15, 17].includes(s.number)
);

const PAGE_TITLE =
  "Top Load Washing Machine Repair in Kakinada | Doorstep Checkup";
const PAGE_DESCRIPTION =
  "Fast Fully Automatic Top Load Washing Machine Checkup & repair all over Kakinada. Gearbox clutch, suspension rods, inlet valve, drain pump, pressure sensor & PCB error fixes. Discuss pricing directly via Call or WhatsApp.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Top Load Washing Machine Repair Kakinada",
    "Fully Automatic Top Load Washing Machine Checkup Kakinada",
    "Top Load Gearbox Clutch Replacement Kakinada",
    "Washing Machine Suspension Rod Replacement Kakinada",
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

const TOP_LOAD_ISSUES: ServiceIssueDetail[] = [
  {
    symptom: "Water Not Filling or Filling Slowly (IE / 4E Error)",
    cause: "Hard-water sediment blocking inlet mesh or burned water inlet solenoid valve coil.",
    fix: "Inlet filter cleaning and genuine water inlet valve replacement on site.",
  },
  {
    symptom: "Water Not Draining & Spin Stuck (OE / 5E Error)",
    cause: "Lint/coins jamming drain pump impeller or broken drain retractor motor.",
    fix: "Drain trap flush, drain pump replacement, and flexible drain pipe check.",
  },
  {
    symptom: "Heavy Banging & Unbalanced Spin Vibration (UE / UB Error)",
    cause: "Weak 4-rod suspension dampers, loose drum hub nut, or faulty lid switch sensor.",
    fix: "Suspension rod set replacement, lid switch repair, and spirit-level balancing.",
  },
  {
    symptom: "Drum Not Spinning / Grinding Noise During Wash",
    cause: "Worn top-load gearbox clutch assembly, stripped pulsator splines, or drive belt slip.",
    fix: "Gearbox & clutch assembly replacement, agitator/pulsator repair & belt swap.",
  },
];

const TOP_LOAD_FAQS: FAQItem[] = [
  {
    question: "What is checked in the Fully Automatic Top Load Washing Machine Checkup?",
    answer:
      "We inspect the drum, pulsator/agitator, gearbox clutch assembly, 4-rod suspension dampers, water inlet valve, drain pump, pressure sensor, lid switch, and inverter/non-inverter PCB error codes. Discuss pricing directly via Call or WhatsApp.",
  },
  {
    question: "Why is my top-load machine banging against the cabinet while spinning?",
    answer:
      "Heavy banging and UE error shutdowns happen when the 4 suspension rods lose tension or the tub sits unevenly. Replacing the suspension rod set restores smooth spinning.",
  },
  {
    question: "Can you replace a faulty top-load gearbox and clutch assembly at home?",
    answer:
      "Yes. Our technicians carry compatible gearbox & clutch assemblies for LG, Samsung, Whirlpool, IFB, Godrej, and Haier top-load washers for same-day doorstep replacement.",
  },
  {
    question: "Do you service top-load washers all over Kakinada?",
    answer:
      "Yes, we provide 60-minute doorstep service all over Kakinada, 7 days a week.",
  },
];

export default function TopLoadPage() {
  return (
    <>
      <JsonLd
        data={[
          buildServicePageSchema(service, PATH, PAGE_TITLE, PAGE_DESCRIPTION),
          buildFAQSchema(TOP_LOAD_FAQS),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Top Load Washing Machine Repair Kakinada", path: PATH },
          ]),
        ]}
      />
      <ServicePageTemplate
        breadcrumbLabel="Top Load Washing Machine Repair"
        h1="Top Load Washing Machine Repair in Kakinada — 60-Min Doorstep Service"
        heroSummary="Specialized doorstep technicians all over Kakinada for Fully Automatic Top Load washing machines. We fix IE/OE/UE/PE/dE error codes, gearbox clutch, suspension rods, inlet valves, drain pumps & PCBs—discuss pricing directly."
        services={[service]}
        relatedCatalogItems={relatedItems}
        defaultServiceTitle={service.title}
        checklistTitle="Top Load Checkup & Repair Scope"
        checklistItems={[
          "Drum, pulsator/agitator & gearbox clutch assembly inspection",
          "Water inlet solenoid valve & water-level pressure sensor check",
          "Drain pump motor, retractor & drain pipe blockage testing",
          "4-rod suspension balance, drive belt & lid switch sensor test",
          "Inverter / non-inverter PCB error code & spin motor diagnostics",
        ]}
        issuesTitle="Top Load Washing Machine Faults We Fix"
        issues={TOP_LOAD_ISSUES}
        faqs={TOP_LOAD_FAQS}
        faqTitle="Top Load Washing Machine Repair FAQs — Kakinada"
      />
    </>
  );
}
