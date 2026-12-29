import { NextResponse } from "next/server";
import { validateBacklinks } from "@/lib/backlinks";
import {
  GitHubApiError,
  getRepoBacklinks,
  updateRepoBacklinks,
  verifyAdminAuth,
} from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const data = await getRepoBacklinks();
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to load backlinks from GitHub." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { backlinks?: unknown; sha?: unknown; commitMessage?: unknown };
  try {
    body = (await request.json()) as {
      backlinks?: unknown;
      sha?: unknown;
      commitMessage?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const validated = validateBacklinks(body.backlinks);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const sha = typeof body.sha === "string" ? body.sha.trim() : null;
  const customMessage =
    typeof body.commitMessage === "string" ? body.commitMessage.trim() : "";

  try {
    const result = await updateRepoBacklinks({
      backlinks: validated.backlinks,
      sha,
      commitMessage: customMessage || "chore(backlinks): update footer sister website backlinks",
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to update backlinks on GitHub." },
      { status: 500 }
    );
  }
}
