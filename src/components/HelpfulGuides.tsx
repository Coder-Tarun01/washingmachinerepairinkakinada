import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Tag } from "lucide-react";
import { getPostBySlug } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog-utils";

const FEATURED_SLUGS = [
  "washing-machine-not-draining-kakinada",
  "washing-machine-shaking-during-spin-kakinada",
  "washing-machine-leaking-water-kakinada",
  "washing-machine-maintenance-tips-kakinada",
] as const;

export function HelpfulGuides() {
  const guides = FEATURED_SLUGS.map((slug) => getPostBySlug(slug)).filter(
    (post): post is NonNullable<typeof post> => post !== null
  );

  if (guides.length === 0) return null;

  return (
    <section
      id="helpful-guides"
      aria-labelledby="helpful-guides-heading"
      className="border-t border-slate-200 bg-slate-50 py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Helpful Guides
            </span>
            <h2
              id="helpful-guides-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl"
            >
              Washing Machine Troubleshooting &amp; Maintenance Guides
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Safe DIY checks and practical washing machine maintenance tips for Kakinada homes
              before you request a technician.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm font-bold text-[#0369A1] transition-colors hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <span>View All Guides</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {guides.map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-300 hover:border-sky-300 hover:shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[#0369A1]">
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {guide.category}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-extrabold leading-snug text-[#0F172A]">
                  <Link
                    href={`/blog/${guide.slug}`}
                    className="rounded-sm transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    {guide.title}
                  </Link>
                </h3>
                {guide.excerpt ? (
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {guide.excerpt}
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <time dateTime={guide.date}>{formatPostDate(guide.date)}</time>
                </span>
                <Link
                  href={`/blog/${guide.slug}`}
                  aria-label={`Read guide: ${guide.title}`}
                  className="inline-flex items-center gap-1 font-bold text-[#0369A1] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <span>Read</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
