import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlogAdminForm } from "@/components/BlogAdminForm";

export const metadata: Metadata = {
  title: "Blog Admin",
  description: "Publish or update Markdown blog posts directly to GitHub.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminBlogPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>View Public Blog</span>
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            GitHub Blog Admin
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-base">
            Create or edit Markdown blog posts, upload media, manage customer reviews &amp; ratings,
            and update footer backlinks committed directly to the{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
              main
            </code>{" "}
            branch. Vercel automatically rebuilds and redeploys whenever changes are saved.
          </p>
        </div>
      </div>

      <BlogAdminForm />
    </section>
  );
}
