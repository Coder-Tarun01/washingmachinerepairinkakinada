export const SERVICE_COVERAGE_LABEL = "All Over Kakinada";

export const COVERAGE_SEGMENTS = [
  {
    title: "Homes & Apartments",
    description:
      "Connect with an independent washing machine technician in Kakinada for residential homes and apartment flats.",
  },
  {
    title: "Independent Houses & Villas",
    description:
      "Request washing machine service in Kakinada for standalone houses and residential layouts, subject to technician availability.",
  },
  {
    title: "Hostels, PGs & Shared Flats",
    description:
      "Enquire on WhatsApp for top-load, front-load, and semi-automatic washer repairs and routine checkups.",
  },
  {
    title: "Guest Houses & Small Setups",
    description:
      "Request help with washer-dryer combos, drum descaling, and washing machine maintenance in Kakinada.",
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
    question: "How does Inti Tarun Services work for washing machine repair in Kakinada?",
    answer:
      "Inti Tarun Services connects customers with independent local technicians in Kakinada, subject to availability. Share your washer details on WhatsApp or call us, and we'll help connect you with an available technician. We do not operate a physical shop or walk-in service center.",
  },
  {
    question: "How are inspection and repair charges decided?",
    answer:
      "There are no fixed online charges listed on this website. Discuss expected inspection and repair charges directly with the assigned independent technician before confirming any visit or approving any repair work.",
  },
  {
    question: "Does sending a WhatsApp message confirm a booking immediately?",
    answer:
      "No. Opening or sending a WhatsApp message submits a service request only. A visit is arranged only after availability, timing, and charges are confirmed directly with you on WhatsApp or by phone.",
  },
  {
    question: "Are you an authorized brand service center?",
    answer:
      "No. Inti Tarun Services is an independent coordination platform and is not affiliated with or authorized by LG, Samsung, Whirlpool, IFB, Bosch, or any other appliance manufacturer. If your washing machine is under manufacturer warranty, check the brand's official service channel first.",
  },
  {
    question: "What types of washing machine service in Kakinada can I request?",
    answer:
      "You can request an independent technician for Fully Automatic Top Load, Fully Automatic Front Load, Semi-Automatic twin-tub machines, Washer Dryer Combos, installation/uninstallation, and hard-water drum descaling.",
  },
  {
    question: "My washing machine shows IE, OE, UE, PE, or dE error codes. Can a technician help?",
    answer:
      "Yes, you can share the exact error code and brand on WhatsApp. Those codes commonly relate to water inlet valves (IE/4E), drain pumps (OE/5E), spin balance or suspension (UE/UB), pressure sensors (PE), or door/lid locks (dE). Availability of specific compatible spare parts can be confirmed directly with the technician.",
  },
  {
    question: "Do you help with washing machine maintenance in Kakinada for hard water?",
    answer:
      "Yes. Borewell and hard water in Kakinada can cause limescale buildup, detergent residue, and odor over time. You can request drum descaling, inlet filter cleaning, and basic maintenance checks through WhatsApp.",
  },
  {
    question: "Why does my washing machine shake heavily or make loud noise during spin?",
    answer:
      "Heavy vibration during spin can come from an unbalanced load, uneven floor leveling, worn top-load suspension rods, or front-load shock absorbers and drum bearings. Check our troubleshooting guide or message us on WhatsApp to request an inspection.",
  },
];
