import { SITE_CONFIG } from "@/config/site";
import { FAQItem } from "@/data/kakinada";
import { ALL_WASHING_MACHINE_SERVICES, FeaturedServiceCard } from "@/data/services";

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_CONFIG.domain}/#organization`,
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.domain,
    description: SITE_CONFIG.disclaimerShort,
    logo: {
      "@type": "ImageObject",
      url: SITE_CONFIG.logoUrl,
      width: 1536,
      height: 1024,
    },
    areaServed: {
      "@type": "City",
      name: SITE_CONFIG.city,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE_CONFIG.schemaTelephone,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["en", "te"],
    },
  };
}

export function buildHomeServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Washing Machine Repair in Kakinada",
    description:
      "Inti Tarun Services connects households in Kakinada with independent local technicians via WhatsApp for washing machine repair, service, installation, and maintenance.",
    url: SITE_CONFIG.domain,
    serviceType:
      "Washing machine repair, washing machine service, washing machine maintenance, installation",
    areaServed: {
      "@type": "City",
      name: SITE_CONFIG.city,
    },
    provider: {
      "@id": `${SITE_CONFIG.domain}/#organization`,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Kakinada Washing Machine Services & Repair Requests",
      itemListElement: ALL_WASHING_MACHINE_SERVICES.map((service) => ({
        "@type": "Offer",
        url: SITE_CONFIG.domain,
        description:
          "Request connection with an available independent local technician via WhatsApp to discuss charges directly.",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.details,
          areaServed: SITE_CONFIG.city,
          provider: {
            "@id": `${SITE_CONFIG.domain}/#organization`,
          },
        },
      })),
    },
  };
}

export function buildFAQSchema(faqs: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildServicePageSchema(
  service: FeaturedServiceCard | FeaturedServiceCard[],
  pagePath: string,
  pageTitle: string,
  pageDescription: string
) {
  const items = Array.isArray(service) ? service : [service];
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: pageTitle,
    description: pageDescription,
    url: `${SITE_CONFIG.domain}${pagePath}`,
    image: `${SITE_CONFIG.domain}${items[0].image}`,
    serviceType: items.map((item) => item.title).join(", "),
    areaServed: {
      "@type": "City",
      name: SITE_CONFIG.city,
    },
    provider: {
      "@id": `${SITE_CONFIG.domain}/#organization`,
    },
    offers: items.map((item) => ({
      "@type": "Offer",
      name: item.title,
      description:
        "Request connection with an available independent local technician via WhatsApp to discuss charges directly.",
      url: `${SITE_CONFIG.domain}${pagePath}`,
    })),
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_CONFIG.domain}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function buildArticleSchema(post: {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  updatedAt?: string;
  author: string;
  featuredImage?: string;
}) {
  const url = `${SITE_CONFIG.domain}/blog/${post.slug}`;
  const absoluteImage = post.featuredImage
    ? /^https?:\/\//i.test(post.featuredImage)
      ? post.featuredImage
      : `${SITE_CONFIG.domain}${post.featuredImage}`
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    datePublished: post.date,
    dateModified: post.updatedAt || post.date,
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_CONFIG.domain,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.domain,
      logo: {
        "@type": "ImageObject",
        url: SITE_CONFIG.logoUrl,
      },
    },
    ...(absoluteImage ? { image: absoluteImage } : {}),
  };
}
