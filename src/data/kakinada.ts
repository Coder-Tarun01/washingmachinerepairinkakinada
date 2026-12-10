export const SERVICE_COVERAGE_LABEL = "All Over Kakinada";

export const COVERAGE_SEGMENTS = [
  {
    title: "Homes & Apartments",
    description:
      "Same-day doorstep washing machine repair across all residential colonies & gated communities all over Kakinada.",
  },
  {
    title: "Independent Houses & Villas",
    description:
      "60-minute washing machine technician dispatch across Kakinada city limits & surrounding layouts.",
  },
  {
    title: "Hostels, PGs & Serviced Flats",
    description:
      "Priority top-load, front-load & semi-automatic washer support for hostels, PGs, and shared homes.",
  },
  {
    title: "Laundromats, Salons & Guest Houses",
    description:
      "Fast washer-dryer combo, drum descaling & motor maintenance for local establishments all over Kakinada.",
  },
] as const;

export const SUPPORTED_BRANDS = [
  "LG",
  "Samsung",
  "Whirlpool",
  "IFB",
  "Bosch",
  "Godrej",
  "Haier",
  "Voltas Beko",
  "Panasonic",
  "Siemens",
] as const;

export type SupportedBrand = (typeof SUPPORTED_BRANDS)[number];

export interface FAQItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FAQItem[] = [
  {
    question: "How does pricing work for a doorstep washing machine checkup in Kakinada?",
    answer:
      "You can discuss pricing directly with our technician on Call or WhatsApp before booking, and again after our multi-point doorstep inspection of the drum, inlet valve, drain pump, suspension, motor, and PCB. No repair begins without your upfront approval.",
  },
  {
    question: "Which areas do your washing machine technicians cover in Kakinada?",
    answer:
      "We cover all over Kakinada—including every city neighborhood, residential colony, apartment complex, and surrounding area—with 60-minute doorstep technician arrival.",
  },
  {
    question: "Do you repair Top Load, Front Load, Semi-Automatic, and Washer Dryer Combos?",
    answer:
      "Yes. Our certified engineers service all four washing machine types: Fully Automatic Top Load, Fully Automatic Front Load, twin-tub Semi-Automatic machines, and Washer Dryer Combos.",
  },
  {
    question: "My washing machine is showing IE, OE, UE, PE, or dE error codes. Can you fix it?",
    answer:
      "Yes. Those common codes point to water inlet valves (IE/4E), drain pumps (OE/5E), spin balance/suspension (UE/UB), pressure sensors (PE), or door/lid locks (dE). We carry OEM sensors, valves, pumps, and switches for same-day repair.",
  },
  {
    question: "Why does my washing machine vibrate heavily or make a loud roar during spin?",
    answer:
      "In Top Load machines, heavy banging comes from weak suspension rods; in Front Load machines, a loud roaring noise during spin usually indicates worn drum bearings, oil seals, or shock absorbers. We inspect and replace these right at your home.",
  },
  {
    question: "Do you provide hard-water drum descaling and tub deep cleaning in Kakinada?",
    answer:
      "Yes. Kakinada borewell and hard water can leave thick limescale inside the drum and on heating coils. Our Drum Descaling & Tub Deep Cleaning removes calcium scale, soap scum, and odor.",
  },
  {
    question: "Do you also handle washing machine installation and shifting uninstallation?",
    answer:
      "Yes. We provide complete installation, uninstallation, spirit-level balancing, tap inlet coupling, and drain pipe setup for all washing machine models all over Kakinada.",
  },
  {
    question: "Which washing machine brands do you service in Kakinada?",
    answer:
      "We service all major brands including LG, Samsung, Whirlpool, IFB, Bosch, Godrej, Haier, Voltas Beko, Panasonic, and Siemens across Top Load, Front Load, Semi-Automatic, and Washer Dryer models.",
  },
];
