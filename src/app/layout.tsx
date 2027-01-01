import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { RouteTransition } from "@/components/RouteTransition";
import { JsonLd } from "@/components/JsonLd";
import { buildOrganizationSchema } from "@/lib/schema";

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
    default: "Washing Machine Repair in Kakinada | Inti Tarun Services",
    template: "%s | Inti Tarun Services",
  },
  description:
    "Need washing machine repair in Kakinada? Inti Tarun Services connects you with local technicians for repair and maintenance via WhatsApp.",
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
    title: "Washing Machine Repair in Kakinada | Inti Tarun Services",
    description:
      "Need washing machine repair in Kakinada? Inti Tarun Services connects you with local technicians for repair and maintenance via WhatsApp.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Washing Machine Repair in Kakinada | Inti Tarun Services",
    description:
      "Need washing machine repair in Kakinada? Inti Tarun Services connects you with local technicians for repair and maintenance via WhatsApp.",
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
        <JsonLd data={buildOrganizationSchema()} />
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
