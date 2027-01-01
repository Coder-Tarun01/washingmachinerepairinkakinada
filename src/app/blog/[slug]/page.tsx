import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Phone, Tag, User } from "lucide-react";
import { getAllPostSlugs, getPostBySlug } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog-utils";
import {
  SITE_CONFIG,
  buildServiceBookingMessage,
  buildWhatsAppUrl,
} from "@/config/site";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: "Post Not Found" };
  }

  const canonical = `${SITE_CONFIG.domain}/blog/${post.slug}`;
  const description = post.excerpt || `${post.title} — ${SITE_CONFIG.brandName}`;
  const imageObj = post.featuredImage ? [{ url: post.featuredImage, alt: post.title }] : undefined;

  return {
    title: post.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: post.title,
      description,
      publishedTime: post.date,
      modifiedTime: post.updatedAt || post.date,
      authors: [post.author],
      ...(imageObj ? { images: imageObj } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      ...(post.featuredImage ? { images: [post.featuredImage] } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const whatsappUrl = buildWhatsAppUrl(
    buildServiceBookingMessage("Washing Machine Checkup")
  );

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <JsonLd data={buildArticleSchema(post)} />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs font-semibold text-slate-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#0369A1]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" className="hover:text-[#0369A1]">
                Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#0F172A]">{post.title}</li>
          </ol>
        </nav>

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#0369A1] ring-1 ring-sky-200">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            {post.category}
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            {post.title}
          </h1>

          {post.excerpt ? (
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
              {post.excerpt}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-sky-600" aria-hidden="true" />
              {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-sky-600" aria-hidden="true" />
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-sky-600" aria-hidden="true" />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        </header>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <MarkdownRenderer content={post.content} />
        </div>

        <div className="mt-10 rounded-2xl bg-[#0F172A] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">
                Still Facing a Washing Machine Issue?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Share your washer details on WhatsApp to connect with an available independent
                local technician in Kakinada.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={SITE_CONFIG.telLink}
                aria-label={`Call ${SITE_CONFIG.phoneDisplay}`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Phone className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <span>{SITE_CONFIG.phoneDisplay}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Send Request on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0369A1] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to all blog guides</span>
          </Link>
        </div>
      </article>
    </>
  );
}
