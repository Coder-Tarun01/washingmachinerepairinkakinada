import type { Metadata } from "next";
import { ALL_WASHING_MACHINE_SERVICES, FEATURED_SERVICE_CARDS } from "@/data/services";
import { FAQItem } from "@/data/kakinada";
import { buildBreadcrumbSchema, buildFAQSchema, buildServicePageSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { ServicePageTemplate, ServiceIssueDetail } from "@/components/ServicePageTemplate";

const PATH = "/washing-machine-installation-kakinada";
const installation = FEATURED_SERVICE_CARDS.find((s) => s.id === "installation-uninstallation")!;
const descaling = FEATURED_SERVICE_CARDS.find((s) => s.id === "drum-descaling-cleaning")!;
const relatedItems = ALL_WASHING_MACHINE_SERVICES.filter((s) =>
  [5, 7, 12, 17, 18].includes(s.number)
);

const PAGE_TITLE =
  "Washing Machine Installation, Descaling & Hose Setup in Kakinada";
const PAGE_DESCRIPTION =
  "Professional Washing Machine Installation & Uninstallation, Drum Descaling & Tub Deep Cleaning (Hard-Water Limescale Removal), and Drain Pipe & Inlet Hose Replacement all over Kakinada. Discuss pricing directly.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Washing Machine Installation Kakinada",
    "Washing Machine Uninstallation Shifting Kakinada",
    "Drum Descaling Tub Deep Cleaning Kakinada",
    "Drain Pipe Inlet Hose Replacement Kakinada",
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
        url: installation.image,
        width: 1248,
        height: 832,
        alt: installation.imageAlt,
      },
      {
        url: descaling.image,
        width: 1248,
        height: 832,
        alt: descaling.imageAlt,
      },
    ],
  },
};

const INSTALL_ISSUES: ServiceIssueDetail[] = [
  {
    symptom: "New or Shifted Machine Shaking Violently on First Spin",
    cause: "Factory transit shipping bolts left inside rear tub or uneven floor foot leveling.",
    fix: "Transit bolt removal, spirit-level foot balancing, and anti-vibration pad setup.",
  },
  {
    symptom: "Water Spraying at Tap Joint or Leaking Behind Machine",
    cause: "Worn rubber washer inside tap adapter or cracked plastic inlet/drain hose.",
    fix: "Heavy-duty tap coupling, braided inlet hose & flexible drain pipe replacement.",
  },
  {
    symptom: "Chalky White Scale, Brown Flakes & Bad Odor on Clothes",
    cause: "Borewell hard-water calcium limescale and detergent sludge trapped behind outer tub.",
    fix: "Full drum descaling & tub deep cleaning plus dispenser & drain trap flushing.",
  },
  {
    symptom: "Water Siphoning Out While Filling During Wash",
    cause: "Drain hose laid flat on floor instead of hooked at recommended 60–90 cm height.",
    fix: "Proper U-bend drain pipe routing and standpipe clamp installation.",
  },
];

const INSTALL_FAQS: FAQItem[] = [
  {
    question: "What is included in Washing Machine Installation & Uninstallation?",
    answer:
      "For new or relocated machines, we remove transit bolts, level all four feet with a spirit level, connect the water inlet tap adapter and drain pipe at the proper anti-siphon height, and run a leak + spin test. For shifting, we safely disconnect hoses and refit transit bolts. Discuss pricing directly.",
  },
  {
    question: "Why is Drum Descaling & Tub Deep Cleaning important in Kakinada?",
    answer:
      "Hard borewell water leaves calcium and iron limescale on the inner drum, outer tub, and heating coil—causing stains on clothes, foul smell, and early bearing/heater wear. Periodic descaling keeps your machine hygienic and efficient.",
  },
  {
    question: "Do you carry extra-long inlet hoses and drain pipes?",
    answer:
      "Yes, we carry 1.5m to 3m braided/PVC water inlet hoses, tap adapters, and flexible outlet drain pipes for immediate doorstep replacement.",
  },
  {
    question: "How can I request installation or descaling in Kakinada?",
    answer:
      "Send your washing machine type, area in Kakinada, and requirement on WhatsApp. Inti Tarun Services helps connect you with an available independent local technician so you can confirm timing and charges directly.",
  },
];

export default function InstallationAndDescalingPage() {
  return (
    <>
      <JsonLd
        data={[
          buildServicePageSchema(
            [installation, descaling],
            PATH,
            PAGE_TITLE,
            PAGE_DESCRIPTION
          ),
          buildFAQSchema(INSTALL_FAQS),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Installation & Drum Descaling Kakinada", path: PATH },
          ]),
        ]}
      />
      <ServicePageTemplate
        breadcrumbLabel="Installation & Drum Descaling"
        h1="Washing Machine Installation, Uninstallation & Drum Descaling in Kakinada"
        heroSummary="Inti Tarun Services connects you with independent local technicians in Kakinada for washer installation, shifting uninstallation, leveling, hard-water drum descaling, and drain/inlet hose setup."
        services={[installation, descaling]}
        relatedCatalogItems={relatedItems}
        defaultServiceTitle={installation.title}
        checklistTitle="Installation, Descaling & Hose Setup Scope"
        checklistItems={[
          "Transit bolt removal/refitting & 4-foot spirit-level vibration balancing",
          "Tap adapter fitting, water inlet hose & pressure leak testing",
          "Anti-siphon drain pipe elevation & outlet hose replacement",
          "Hard-water calcium limescale descaling & outer tub deep flush",
          "Detergent drawer, inlet mesh filter & coin-trap drain cleanout",
        ]}
        issuesTitle="Setup, Leakage & Hard-Water Problems We Solve"
        issues={INSTALL_ISSUES}
        faqs={INSTALL_FAQS}
        faqTitle="Installation & Drum Descaling FAQs — Kakinada"
      />
    </>
  );
}
