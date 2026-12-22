import { NextResponse } from "next/server";
import { serializeMarkdownPost } from "@/lib/blog-markdown";
import { getTodayIsoDate, isValidSlug } from "@/lib/blog-utils";
import {
  GitHubApiError,
  deleteRepoBlogFile,
  getRepoBlogFile,
  listRepoBlogFiles,
  upsertRepoBlogFile,
  verifyAdminAuth,
} from "@/lib/github";

export const dynamic = "force-dynamic";

interface PublishBlogPayload {
  title?: unknown;
  slug?: unknown;
  previousSlug?: unknown;
  previousSha?: unknown;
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
  const previousSlug =
    typeof body.previousSlug === "string"
      ? body.previousSlug.trim().toLowerCase()
      : "";
  const previousSha =
    typeof body.previousSha === "string" ? body.previousSha.trim() : undefined;
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const rawDate = typeof body.date === "string" ? body.date.trim() : "";
  const sha = typeof body.sha === "string" ? body.sha.trim() : undefined;
  const customCommitMessage =
    typeof body.commitMessage === "string" ? body.commitMessage.trim() : "";
  const isRenaming = Boolean(previousSlug && previousSlug !== slug);
  const isExisting = Boolean(body.isExisting || sha || isRenaming);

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
  if (isRenaming && !isValidSlug(previousSlug)) {
    return NextResponse.json(
      { error: "Invalid original blog slug for rename." },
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
    (isRenaming
      ? `chore(blog): rename ${previousSlug}.md to ${slug}.md and update "${title}"`
      : `${isExisting ? "chore(blog): update" : "feat(blog): publish"} "${title}" (${slug}.md)`);

  try {
    if (isRenaming) {
      const targetExists = await getRepoBlogFile(slug);
      if (targetExists) {
        return NextResponse.json(
          {
            error: `A blog post with slug "${slug}" already exists. Choose a different slug before renaming.`,
          },
          { status: 409 }
        );
      }

      const created = await upsertRepoBlogFile({
        slug,
        markdown,
        commitMessage,
      });

      try {
        await deleteRepoBlogFile({
          slug: previousSlug,
          sha: previousSha || sha,
          commitMessage: `chore(blog): remove old file ${previousSlug}.md after rename to ${slug}.md`,
        });
      } catch (deleteError) {
        const reason =
          deleteError instanceof GitHubApiError
            ? deleteError.message
            : "Unknown error while deleting old file.";
        return NextResponse.json(
          {
            error: `Renamed post was saved as ${created.path}, but deleting the old file ${previousSlug}.md failed: ${reason}. Please delete ${previousSlug}.md manually from the sidebar.`,
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          ...created,
          action: "updated" as const,
          renamedFrom: previousSlug,
        },
        { status: 200 }
      );
    }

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
