import matter from "gray-matter";
import { SITE_CONFIG } from "@/config/site";
import { estimateReadingTime } from "@/lib/blog-utils";

export interface BlogPostFrontmatter {
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  updatedAt?: string;
}

export interface BlogPostSummary extends BlogPostFrontmatter {
  slug: string;
  readingTimeMinutes: number;
  featuredImage?: string;
}

export function extractFirstMarkdownImage(content: string): string | undefined {
  const match = content.match(/!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/);
  if (!match) return undefined;
  const raw = match[1].trim();
  if (/^\/(?!\/)/.test(raw) || /^https?:\/\//i.test(raw)) {
    const cleanPath = raw.split(/[?#]/)[0].toLowerCase();
    if (/\.(mp4|webm|mov)$/i.test(cleanPath)) return undefined;
    return raw;
  }
  return undefined;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function buildExcerpt(rawExcerpt: unknown, content: string): string {
  if (typeof rawExcerpt === "string" && rawExcerpt.trim().length > 0) {
    return rawExcerpt.trim();
  }
  const firstParagraph = content
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .find((block) => block.length > 0 && !block.startsWith("#") && !block.startsWith("```"));
  if (!firstParagraph) return "";
  const cleaned = firstParagraph
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 160 ? `${cleaned.slice(0, 157).trimEnd()}...` : cleaned;
}

export function parseMarkdownPost(slug: string, rawMarkdown: string): BlogPost {
  const { data, content } = matter(rawMarkdown);
  const title =
    typeof data.title === "string" && data.title.trim().length > 0
      ? data.title.trim()
      : slug
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

  const excerpt = buildExcerpt(data.excerpt, content);
  const date = normalizeDate(data.date);
  const updatedAt =
    typeof data.updatedAt === "string" || data.updatedAt instanceof Date
      ? normalizeDate(data.updatedAt)
      : undefined;
  const author =
    typeof data.author === "string" && data.author.trim().length > 0
      ? data.author.trim()
      : SITE_CONFIG.brandName;
  const category =
    typeof data.category === "string" && data.category.trim().length > 0
      ? data.category.trim()
      : "Repair Tips";

  const featuredImage = extractFirstMarkdownImage(content);

  return {
    slug,
    title,
    excerpt,
    date,
    ...(updatedAt ? { updatedAt } : {}),
    author,
    category,
    content: content.trim(),
    readingTimeMinutes: estimateReadingTime(content),
    ...(featuredImage ? { featuredImage } : {}),
  };
}

export function serializeMarkdownPost(input: {
  title: string;
  excerpt?: string;
  date: string;
  author?: string;
  category?: string;
  updatedAt?: string;
  content: string;
}): string {
  const frontmatter: Record<string, string> = {
    title: input.title.trim(),
    date: input.date.trim(),
    author: input.author?.trim() || SITE_CONFIG.brandName,
    category: input.category?.trim() || "Repair Tips",
  };

  if (input.excerpt?.trim()) {
    frontmatter.excerpt = input.excerpt.trim();
  }
  if (input.updatedAt?.trim()) {
    frontmatter.updatedAt = input.updatedAt.trim();
  }

  return matter.stringify(`${input.content.trim()}\n`, frontmatter);
}
