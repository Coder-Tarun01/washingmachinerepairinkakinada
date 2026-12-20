import fs from "fs";
import path from "path";
import {
  type BlogPost,
  type BlogPostFrontmatter,
  type BlogPostSummary,
  parseMarkdownPost,
  serializeMarkdownPost,
} from "@/lib/blog-markdown";
import { isValidSlug } from "@/lib/blog-utils";

export type { BlogPost, BlogPostFrontmatter, BlogPostSummary };
export { parseMarkdownPost, serializeMarkdownPost };

export const BLOG_CONTENT_DIR = path.join(process.cwd(), "content", "blog");

export function getAllPostSlugs(): string[] {
  if (!fs.existsSync(BLOG_CONTENT_DIR)) {
    return [];
  }
  return fs
    .readdirSync(BLOG_CONTENT_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
    .filter(isValidSlug);
}

export function getAllPosts(): BlogPostSummary[] {
  if (!fs.existsSync(BLOG_CONTENT_DIR)) {
    return [];
  }

  return getAllPostSlugs()
    .map((slug) => {
      const filePath = path.join(BLOG_CONTENT_DIR, `${slug}.md`);
      const raw = fs.readFileSync(filePath, "utf-8");
      const post = parseMarkdownPost(slug, raw);
      const { content: _content, ...summary } = post;
      void _content;
      return summary;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function getPostBySlug(slug: string): BlogPost | null {
  if (!isValidSlug(slug)) {
    return null;
  }
  const filePath = path.join(BLOG_CONTENT_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return parseMarkdownPost(slug, raw);
}
