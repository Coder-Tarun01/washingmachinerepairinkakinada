import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Phone, Tag } from "lucide-react";
import { getAllPosts } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog-utils";
import {
  SITE_CONFIG,
  buildServiceBookingMessage,
  buildWhatsAppUrl,
} from "@/config/site";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Washing Machine Care Blog & Repair Guides",
  description:
    "Practical washing machine maintenance tips, safe troubleshooting checks, and repair guidance for households in Kakinada.",
  alternates: {
    canonical: `${SITE_CONFIG.domain}/blog`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_CONFIG.domain}/blog`,
    title: "Washing Machine Care Blog & Repair Guides | Inti Tarun Services",
    description:
      "Practical washing machine maintenance tips, safe troubleshooting checks, and repair guidance for households in Kakinada.",
  },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const whatsappUrl = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Checkup")
  );

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs font-semibold text-slate-500">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-[#0369A1]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0F172A]">Blog</li>
            </ol>
          </nav>

          <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#0369A1] ring-1 ring-sky-200">
            Kakinada Washer Care Guides
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
            Washing Machine Repair Tips &amp; Guides
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Helpful maintenance advice, hard-water care tips, and quick troubleshooting guides
            written for homes across Kakinada.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <h2 className="text-xl font-extrabold text-[#0F172A]">
              No blog posts published yet
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Check back soon for washing machine care guides and repair tips.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-[#0369A1]">
                      <Tag className="h-3 w-3" aria-hidden="true" />
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {post.readingTimeMinutes} min read
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold tracking-tight text-[#0F172A] transition-colors group-hover:text-[#0369A1]">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  {post.excerpt ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                      {post.excerpt}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  </span>
                  <Link
                    href={`/blog/${post.slug}`}
                    aria-label={`Read guide: ${post.title}`}
                    className="inline-flex items-center gap-1 rounded-sm font-bold text-[#0369A1] transition-colors hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-14 rounded-2xl bg-[#0F172A] p-8 text-white shadow-sm sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold tracking-tight">
                Need a Washing Machine Technician in Kakinada?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300 sm:text-base">
                Share your washing machine details on WhatsApp. Inti Tarun Services connects you
                with available independent local technicians in Kakinada — confirm availability and
                charges before work begins.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.telLink}
                aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Phone className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <span>{SITE_CONFIG.phoneDisplay}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Send Request on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
