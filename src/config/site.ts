export const SITE_CONFIG = {
  brandName: "Kakinada Washing Machine Care",
  shortName: "Kakinada Washer Care",
  domain: "https://washingmachinerepairinkakinada.taruninti.in",
  logoPath: "/my logo.png",
  logoUrl: "https://washingmachinerepairinkakinada.taruninti.in/my%20logo.png",
  ogImage: {
    url: "/my%20logo.png",
    width: 1536,
    height: 1024,
    alt: "Kakinada Washing Machine Care logo",
  },
  telLink: "tel:+919848151735",
  schemaTelephone: "+91-9848151735",
  whatsappNumber: "919848151735",
  pricingLabel: "Discuss Directly",
  ratingValue: "4.9",
  reviewCountLabel: "215.4k+ Verified Reviews",
  reviewCountNumeric: 215400,
  serviceHours: "Mon - Sun: 7:00 AM - 10:00 PM",
  city: "Kakinada",
  state: "Andhra Pradesh",
  country: "IN",
  creditUrl: "https://taruninti.in",
  creditLabel: "taruninti.in",
} as const;

export const SISTER_WEBSITES = [
  {
    label: "Fridge Repair in Kakinada",
    href: "https://fridgerepairinkakinada.taruninti.in/",
  },
  {
    label: "AC Repair in Kakinada",
    href: "https://acrepairinkakinada.taruninti.in/",
  },
] as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildServiceBookingMessage(serviceName: string, area?: string): string {
  const trimmed = area?.trim() ?? "";
  const locationPart =
    trimmed.length > 0 && trimmed.toLowerCase() !== "all over kakinada"
      ? ` in ${trimmed}`
      : " (All Over Kakinada)";
  return `Hello ${SITE_CONFIG.brandName}, I would like to discuss directly and book ${serviceName}${locationPart}. Please share the earliest 60-minute technician slot.`;
}
