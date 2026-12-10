import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { RouteTransition } from "@/components/RouteTransition";
import { JsonLd } from "@/components/JsonLd";
import { buildLocalBusinessSchema } from "@/lib/schema";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F172A",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    default: "Washing Machine Repair in Kakinada | 60-Min Doorstep Service",
    template: "%s | Kakinada Washing Machine Care",
  },
  description:
    "Need fast washing machine repair in Kakinada? Certified doorstep technicians for Top Load, Front Load, Semi-Automatic, Washer Dryer Combo, Installation & Drum Descaling. Discuss pricing directly via Call or WhatsApp.",
  keywords: [
    "Washing Machine Repair in Kakinada",
    "Top Load Washing Machine Repair Kakinada",
    "Front Load Washing Machine Repair Kakinada",
    "Semi Automatic Washing Machine Repair Kakinada",
    "Washer Dryer Combo Repair Kakinada",
    "Washing Machine Installation Kakinada",
    "Washing Machine Drum Descaling Kakinada",
    "Doorstep Washing Machine Mechanic Kakinada",
    "Kakinada Washing Machine Care",
  ],
  authors: [{ name: SITE_CONFIG.brandName }],
  creator: SITE_CONFIG.brandName,
  publisher: SITE_CONFIG.brandName,
  icons: {
    icon: [{ url: "/my%20logo.png", type: "image/png" }],
    apple: [{ url: "/my%20logo.png", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_CONFIG.domain,
    siteName: SITE_CONFIG.brandName,
    title: "Washing Machine Repair in Kakinada | 60-Min Doorstep Service",
    description:
      "Fast doorstep washing machine repair all over Kakinada for Top Load, Front Load, Semi-Automatic, Washer Dryer Combo & Installation. Discuss pricing directly.",
    images: [SITE_CONFIG.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Washing Machine Repair in Kakinada | 60-Min Doorstep Service",
    description:
      "60-minute doorstep washing machine repair & checkup all over Kakinada. Discuss pricing directly on Call or WhatsApp.",
    images: ["/my%20logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#F8FAFC] text-[#0F172A]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F172A] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>
        <JsonLd data={buildLocalBusinessSchema()} />
        <Navbar />
        <main id="main-content" className="flex-1">
          <RouteTransition>{children}</RouteTransition>
        </main>
        <Footer />
        <MobileStickyBar />
      </body>
    </html>
  );
}
