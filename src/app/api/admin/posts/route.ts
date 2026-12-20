import { NextResponse } from "next/server";
import { serializeMarkdownPost } from "@/lib/blog-markdown";
import { getTodayIsoDate, isValidSlug } from "@/lib/blog-utils";
import {
  GitHubApiError,
  listRepoBlogFiles,
  upsertRepoBlogFile,
  verifyAdminAuth,
} from "@/lib/github";

export const dynamic = "force-dynamic";

interface PublishBlogPayload {
  title?: unknown;
  slug?: unknown;
  content?: unknown;
  excerpt?: unknown;
  date?: unknown;
  author?: unknown;
  category?: unknown;
  sha?: unknown;
  commitMessage?: unknown;
  isExisting?: unknown;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const files = await listRepoBlogFiles();
    return NextResponse.json({ files });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to list blog posts from GitHub." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: PublishBlogPayload;
  try {
    body = (await request.json()) as PublishBlogPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const rawDate = typeof body.date === "string" ? body.date.trim() : "";
  const sha = typeof body.sha === "string" ? body.sha.trim() : undefined;
  const customCommitMessage =
    typeof body.commitMessage === "string" ? body.commitMessage.trim() : "";
  const isExisting = Boolean(body.isExisting || sha);

  if (!title) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }
  if (title.length > 160) {
    return NextResponse.json(
      { error: "Title must be 160 characters or fewer." },
      { status: 400 }
    );
  }
  if (!isValidSlug(slug)) {
    return NextResponse.json(
      {
        error:
          "Slug must contain only lowercase letters, numbers, and single hyphens (max 100 chars).",
      },
      { status: 400 }
    );
  }
  if (!content) {
    return NextResponse.json({ error: "Markdown content is required." }, { status: 400 });
  }
  if (content.length > 200_000) {
    return NextResponse.json(
      { error: "Content exceeds the maximum allowed size." },
      { status: 400 }
    );
  }
  if (rawDate && !ISO_DATE_REGEX.test(rawDate)) {
    return NextResponse.json(
      { error: "Date must use YYYY-MM-DD format." },
      { status: 400 }
    );
  }

  const today = getTodayIsoDate();
  const date = rawDate || today;
  const markdown = serializeMarkdownPost({
    title,
    excerpt,
    date,
    author,
    category,
    updatedAt: isExisting ? today : undefined,
    content,
  });

  const commitMessage =
    customCommitMessage ||
    `${isExisting ? "chore(blog): update" : "feat(blog): publish"} "${title}" (${slug}.md)`;

  try {
    const result = await upsertRepoBlogFile({
      slug,
      markdown,
      commitMessage,
      sha,
    });
    return NextResponse.json(result, { status: result.action === "created" ? 201 : 200 });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to publish blog post to GitHub." },
      { status: 500 }
    );
  }
}
