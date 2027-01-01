import backlinksData from "../../content/backlinks.json";
import type { BacklinkItem } from "@/lib/backlinks";

export const SITE_CONFIG = {
  brandName: "Inti Tarun Services",
  serviceTitle: "Washing Machine Repair in Kakinada",
  shortName: "Inti Tarun Services",
  domain: "https://washingmachinerepairinkakinada.taruninti.in",
  logoPath: "/my logo.png",
  logoUrl: "https://washingmachinerepairinkakinada.taruninti.in/my%20logo.png",
  phoneDisplay: "+91 98481 51735",
  telLink: "tel:+919848151735",
  schemaTelephone: "+91-9848151735",
  whatsappNumber: "919848151735",
  pricingLabel: "Discuss Directly",
  serviceHours: "Enquiries: Mon - Sun, 7:00 AM - 10:00 PM",
  city: "Kakinada",
  state: "Andhra Pradesh",
  country: "IN",
  disclaimerShort:
    "Inti Tarun Services connects customers with independent local technicians, subject to availability. We do not operate a physical shop and are not an authorized brand service center.",
  creditUrl: "https://taruninti.in",
  creditLabel: "taruninti.in",
} as const;

export const SISTER_WEBSITES: readonly BacklinkItem[] = backlinksData;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildServiceBookingMessage(serviceName: string, area?: string): string {
  const trimmed = area?.trim() ?? "";
  const locationPart =
    trimmed.length > 0 && trimmed.toLowerCase() !== "all over kakinada"
      ? ` in ${trimmed}`
      : " (Kakinada)";
  return `Hello ${SITE_CONFIG.brandName}, I would like to request a connection with an available independent local technician for ${serviceName}${locationPart}. Please let me know about availability so we can confirm charges before work begins.`;
}
