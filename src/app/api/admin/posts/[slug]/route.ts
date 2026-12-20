import { NextResponse } from "next/server";
import { isValidSlug } from "@/lib/blog-utils";
import {
  GitHubApiError,
  deleteRepoBlogFile,
  getRepoBlogFile,
  verifyAdminAuth,
} from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { slug } = await context.params;
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: "Invalid blog slug." }, { status: 400 });
  }

  try {
    const post = await getRepoBlogFile(slug);
    if (!post) {
      return NextResponse.json({ error: "Blog post not found in repository." }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to load blog post from GitHub." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { slug } = await context.params;
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: "Invalid blog slug." }, { status: 400 });
  }

  let sha: string | undefined;
  let commitMessage: string | undefined;

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      const body = (await request.json()) as {
        sha?: unknown;
        commitMessage?: unknown;
      };
      if (typeof body.sha === "string" && body.sha.trim()) {
        sha = body.sha.trim();
      }
      if (typeof body.commitMessage === "string" && body.commitMessage.trim()) {
        commitMessage = body.commitMessage.trim();
      }
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }
  }

  try {
    const result = await deleteRepoBlogFile({
      slug,
      sha,
      commitMessage: commitMessage || `chore(blog): delete ${slug}.md`,
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to delete blog post from GitHub." },
      { status: 500 }
    );
  }
}
